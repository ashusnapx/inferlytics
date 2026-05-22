# System Failure Modes & Graceful Degradation Workflows

This document outlines the resilience architecture, failure modes, impact ratings, and recovery strategies for the Inferlytics observability and inference logging platform.

---

## Summary Matrix

| ID | Failure Mode | Severity | System Impact | Graceful Degradation Policy | Recovery Workflow |
|---|---|---|---|---|---|
| F-01 | Primary LLM Provider Outage | High | Outbound API requests fail | **Automatic Fallback Routing**: Circuit breaker trips preferred provider, switches to fallback chain (OpenAI -> Anthropic). | Circuit transitions to HALF_OPEN after timeout. Success closes the circuit. |
| F-02 | PostgreSQL Database Outage | Critical | Unable to persist telemetry logs | **Memory Queue Buffering**: Enqueue logs in Redis/BullMQ cache up to memory limit; pause active DB writes. | Workers re-establish connection pool and drain queue once PostgreSQL recovers. |
| F-03 | Redis Broker Outage | High | BullMQ ingestion & rate limiting fail | **Synchronous Fallback**: Bypass queue; write incoming telemetry events directly to PostgreSQL. | Redis service restarts, BullMQ re-initializes queues and drains backlog. |
| F-04 | Downstream Billing / 401 Codes | Medium | Requests fail due to keys/limits | **Instant Circuit Trip**: Skip standard threshold timers, instantly trip breaker, route to fallback. | DevOps updates credentials in Vault/Config. Closed loop checks restore provider. |
| F-05 | Telemetry Ingestion Overload | Medium | Network bottleneck on API gateway | **Token Bucket Rate Limiting + Client-Side Batching**: SDK holds buffers and backs off. | Ingest pipeline auto-scales worker instances to process BullMQ depth. |
| F-06 | Client Chat Stream Interruption | Low | Stream disconnected mid-response | **Active Handle Cleanup**: Terminate provider request immediately to save costs; save partial content with state `CANCELLED`. | Client UI prompts user to retry. DB holds partial message trace. |
| F-07 | PII Redaction Bottleneck | Low | Slow regex parsing on massive tokens | **Timeout Guard**: Redaction is bypassed on token blobs taking >50ms, replacing content with safe dummy placeholders. | Redactor processes are moved to asynchronous pool or edge proxies. |

---

## Detailed Scenarios

### F-01: Primary LLM Provider Outage (e.g. Gemini API returns 500s)

* **Impact**: Developers attempting to run active chat inference receive errors. Observability dashboards show spikes in error rates.
* **Resilient Degradation**:
  1. The API's `CircuitBreakerService` tracks consecutive failures for the `GEMINI` provider.
  2. Once the threshold (default: 5) is met, the circuit transitions to **OPEN**.
  3. The `ProviderFactory` intercepts all incoming chat requests and routes them to the next healthy provider in the fallback chain (`OPENAI` -> `ANTHROPIC`).
  4. Telemetry logs are stamped with `fallbackUsed = true` and `fallbackProvider = "OPENAI"`.
* **Automated Recovery**:
  1. The circuit remains **OPEN** for a configured timeout (default: 30,000ms).
  2. After this period, the next request triggers a **HALF_OPEN** state, routing a test probe to the primary provider.
  3. If the probe succeeds, the circuit transitions back to **CLOSED** (fully restored). If it fails, the circuit returns to **OPEN** and resets the timer.

---

### F-02: PostgreSQL Database Connection Outage

* **Impact**: API is unable to read/write sessions, conversations, messages, or persist telemetry logs from the ingestion queue.
* **Resilient Degradation**:
  1. The API gateway continues receiving telemetry events from the SDK.
  2. Instead of failing the requests, the `IngestionService` enqueues the logs into `BullMQ` (hosted in Redis).
  3. If the database remains offline, the background worker (`IngestionProcessor`) retries database transactions with exponential backoff, leaving the jobs in the queue rather than dropping them.
* **Automated Recovery**:
  1. The `PrismaService` implements a connection watchdog that periodically attempts reconnects.
  2. Once database connectivity is restored, the BullMQ worker processor drains the queue, preserving 100% of telemetry data.

---

### F-03: Redis / BullMQ Outage

* **Impact**: Rate limiting middleware defaults to open, SSE active dashboard feeds are suspended, and background log queuing via BullMQ is unavailable.
* **Resilient Degradation**:
  1. The `IngestionService` intercepts the Redis connection loss.
  2. It activates **Synchronous Write Fallback**, bypassing the BullMQ queue entirely.
  3. Telemetry logs are written directly to PostgreSQL in real-time, accepting a slight latency penalty on the `/ingest` HTTP route rather than losing logging events.
* **Automated Recovery**:
  1. Node's `ioredis` driver attempts automatic reconnection.
  2. Once Redis is online, workers and rate limiters automatically switch back to high-throughput queue processing.

---

### F-04: Downstream Provider Billing Exhaustion (402) or Key Revocation (401)

* **Impact**: Inference fails instantly. Standard circuit breakers require multiple failures, which would cause several user requests to fail before routing to a healthy provider.
* **Resilient Degradation**:
  1. The NestJS provider adapter captures the HTTP 401 or 402 error code.
  2. The adapter throws a specialized `LLMBillingException` or `LLMAuthException`.
  3. The `ProviderFactory` intercepts this exception and **instantly trips** the circuit breaker to **OPEN** for that provider, bypassing consecutive failure threshold count checks.
  4. Traffic is routed immediately to fallback providers, ensuring zero additional failures for users.
* **Automated Recovery**:
  1. A Slack alert is sent to operations via Webhook.
  2. DevOps rotates keys or tops up billing, updating settings in the API configuration.
  3. Circuit is manually reset via an admin CLI command, or naturally transitions during its next probe phase.

---

### F-05: Telemetry Ingestion Overload (Spike in traffic)

* **Impact**: Telemetry writes overwhelm NestJS API memory or saturate network bandwidth, increasing API response times.
* **Resilient Degradation**:
  1. The API activates **Token Bucket Rate Limiting** per IP / API token, returning HTTP 429 when limits are breached.
  2. The client SDK captures the 429 response, buffers logging events locally, and schedules a retry using **exponential backoff with randomized jitter**.
* **Automated Recovery**:
  1. As load spikes subside, the SDK flushes buffered events in optimal chunk sizes.
  2. Horizontal pod autoscalers (HPAs) detect high CPU/Network utilization in NestJS containers and provision additional worker nodes to handle load.

---

### F-06: Client Chat Stream Disconnection (User closes browser tab mid-generation)

* **Impact**: LLM provider continues generating tokens and charging costs, but the client is no longer listening, resulting in wasted spend.
* **Resilient Degradation**:
  1. The NestJS SSE endpoint detects the client's socket connection reset.
  2. The server calls the abort controller on the active Google GenAI / Gemini streaming request, immediately terminating token generation at the source.
  3. The server logs the transaction as `CANCELLED` and saves the partially generated message to preserve debug context.
* **Automated Recovery**:
  1. System resource handles are freed immediately. Standard browser reconnections allow the user to view conversation history.

---

### F-07: PII Redaction Engine Bottleneck

* **Impact**: Processing extremely large text fields (e.g., massive system prompts or code scripts) through regex loops blocks Node's single-threaded event loop, increasing ingestion latency.
* **Resilient Degradation**:
  1. The SDK and API redactors wrap regex evaluations in a execution timer.
  2. If redaction takes longer than 50ms, the engine interrupts the regex loop.
  3. The text is marked with `[REDACTION_TIMEOUT_WARNING]`, and the raw content is discarded or fully replaced with dummy placeholders to guarantee security.
* **Automated Recovery**:
  1. Heavy redaction jobs can be delegated to secondary worker nodes running in dedicated threads or Edge functions, separating logging processing from main API servers.
