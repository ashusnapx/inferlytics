# Service Level Objectives (SLOs) & Measurement Methodologies

This document defines the Service Level Indicators (SLIs), Service Level Objectives (SLOs), and the operational measurement methodologies for the Inferlytics platform.

---

## 1. Platform SLIs & SLOs

| Objective                       | Category     | Service Level Indicator (SLI)                                                                              | Target (SLA/SLO)                       | Error Budget                                   |
| ------------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------- | -------------------------------------- | ---------------------------------------------- |
| **API Availability**            | Availability | `%` of successful requests (`2xx`, `3xx`) over total requests to `POST /api/v1/ingest` and `/api/v1/chat`. | **99.9%** / month                      | 0.1% (43.2 minutes of downtime / month)        |
| **Ingestion Latency**           | Performance  | Time elapsed from receiving log at `/ingest` to enqueuing in BullMQ.                                       | **< 15ms** (p95)<br>**< 50ms** (p99)   | 5% of requests exceeding limits                |
| **Pipeline Durability**         | Reliability  | Ratio of successfully written telemetry records to PG over total enqueued BullMQ events.                   | **99.999%**                            | 0.001% (1 in 100,000 lost events)              |
| **Inference Streaming Latency** | Performance  | Time to First Token (TTFT) for streamed chat completions.                                                  | **< 350ms** (p50)<br>**< 800ms** (p95) | 5% of tokens exceeding limits                  |
| **PII Redaction Accuracy**      | Security     | Ratio of PII occurrences successfully redacted before storage (evaluated via periodic compliance audits).  | **100%**                               | 0% (Zero-leak policy for production keys/SSNs) |
| **Worker Processing Delay**     | Performance  | Lag from enqueuing an event in BullMQ to database insertion.                                               | **< 1000ms** (p95)                     | 5% of queue backlog processing >1s             |

---

## 2. SLI Measurement Methodologies

### 2.1 API Availability

- **Definition**: `Successful Requests / Total Requests * 100` (excluding HTTP 400 validation errors).
- **Measurement**: Captured at the API Gateway layer (Pino logs) and aggregated via queries on HTTP response codes.
- **SQL Measurement Query**:
  ```sql
  SELECT
    (COUNT(CASE WHEN status_code >= 200 AND status_code < 400 THEN 1 END) * 100.0) / COUNT(*) AS availability_pct
  FROM api_request_logs
  WHERE created_at >= NOW() - INTERVAL '30 days';
  ```

### 2.2 Ingestion Latency (API Layer)

- **Definition**: High-resolution difference measured via our `TimingInterceptor` using `process.hrtime()`.
- **Measurement**: Stamped on response headers as `X-Response-Time` and logged by the structured Pino logger.
- **Target Metric**:
  - **Good Event**: Request time ≤ 15ms.

### 2.3 Pipeline Durability (At-Least-Once Delivery)

- **Definition**: Evaluates whether logs enqueued via `/ingest` are fully persisted.
- **Measurement**: Calculated by comparing incoming event count counts in API gateway logs against successfully persisted records in `inference_logs` with matches on `requestId`.
- **Formula**:
  $$\text{Durability} = \left( 1 - \frac{\text{Dropped Events}}{\text{Enqueued Events}} \right) \times 100$$

### 2.4 Time to First Token (TTFT)

- **Definition**: Milliseconds elapsed between sending request to provider and receiving the first SSE message chunk.
- **Measurement**: Tracked inside `GeminiAdapter` using our `HighResTimer` class and logged under the `timeToFirstTokenMs` property in `InferenceLog`.
- **SLA Thresholds**:
  - **Healthy (Green)**: TTFT < 350ms.
  - **Warning (Yellow)**: TTFT 350ms - 800ms.
  - **Breached (Red)**: TTFT > 800ms.

### 2.5 Worker Processing Delay (BullMQ queue delay)

- **Definition**: Time elapsed between `createdAt` (when event occurred at the client/SDK) and the actual database insertion timestamp.
- **Measurement**: Calculated by comparing `statusChangedAt` or PG row creation times against `createdAt` timestamp.
- **Formula**:
  $$\text{Processing Delay} = t_{\text{DB Insertion}} - t_{\text{Event Creation}}$$

---

## 3. Alerts & Error Budget Policies

### 3.1 Alerting Thresholds

Operations are alerted when error budget consumption rates spike:

1. **Warning Alert (Slack)**: 10% of the monthly error budget consumed within a 24-hour window.
2. **Critical Alert (PagerDuty)**: 50% of the monthly error budget consumed within a 1-hour window (indicates major system or provider outage).

### 3.2 Error Budget Depletion Policy

If the **API Availability SLO** falls below 99.9% within a rolling 30-day window:

- Platform development is frozen.
- The engineering team shifts 100% of engineering bandwidth to site reliability engineering (SRE), addressing queue optimization, connection pooling, and circuit breaker tuning until availability meets the target.
