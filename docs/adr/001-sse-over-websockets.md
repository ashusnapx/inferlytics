# 1. SSE over WebSockets for Real-Time Telemetry & Chat Streaming

## Status: Accepted

## Context
Our AI platform requires real-time capabilities in two primary areas:
1. **Interactive AI Chat**: Streaming responses dynamically from providers (like Gemini) to user interfaces, showing text as it's generated.
2. **Observability Feed**: Broadcasting active inference logs and health updates to developer dashboards.

We need a lightweight, production-grade protocol that operates efficiently over standard HTTP/2, works seamlessly with reverse proxies, supports native browser reconnections, and remains simple to scale horizontally.

## Decision
We chose **Server-Sent Events (SSE)** (standardized under HTML5) as our primary streaming protocol rather than WebSockets.

## Consequences

### Positive Outcomes
* **Simplicity & Standard Compliance**: SSE operates over standard, unidirectional HTTP streams. No custom framing, connection handshakes, or framing engines are required.
* **Built-in Resilience**: Browsers automatically attempt reconnection with exponential backoff on stream drops without requiring complex client-side keep-alive wrappers.
* **HTTP/2 Efficiency**: Under HTTP/2, multiplexing eliminates the concurrent-connection limitation of HTTP/1.1, allowing multiple SSE streams to be multiplexed over a single TCP connection.
* **Corporate Firewall Compatibility**: Since SSE utilizes port 80/443 over pure HTTP/S, it traverses enterprise proxy networks and strict corporate firewalls that typically reject long-standing WebSocket connections.

### Negative Outcomes
* **Unidirectional Limitation**: SSE only allows data transit from server-to-client. Client interactions (like sending a new chat message) must occur via separate standard REST POST endpoints, adding nominal HTTP overhead.
* **Browser Limitations on HTTP/1.1**: If HTTP/2 is unavailable, browsers limit concurrent SSE streams to 6 per domain, which is a consideration for developer multi-tab use cases.

## Alternatives Considered

### WebSockets
* *Why Rejected*: WebSockets are fully duplex and stateful, introducing significant state overhead. Managing WebSocket gateways behind load-balancers requires complex sticky sessions or external coordination mechanisms (like Redis adapter pub/sub). Given our unidirectional requirements, the stateful complexity of WebSockets was unjustified.
