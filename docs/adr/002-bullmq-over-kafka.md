# 2. BullMQ over Apache Kafka for Telemetry Ingestion

## Status: Accepted

## Context
High-volume telemetry events are sent via our SDK and third-party gateways to `POST /api/v1/ingest`. To prevent database exhaustion (Write Amplification) and protect the main web servers from synchronous bottlenecks, we need a reliable ingestion queue that buffers raw events and drains them in batches into PostgreSQL. 

The queue must support:
1. High-throughput queuing.
2. Custom retry strategies and Dead Letter Queue (DLQ) support for poison pills.
3. Lightweight operational footprint for early-to-mid stage startup deployments.

## Decision
We chose **BullMQ** (powered by Redis) as our message broker instead of Apache Kafka.

## Consequences

### Positive Outcomes
* **Operational Simplicity**: BullMQ runs entirely on Redis. Since Redis is already required in our stack for gateway rate limiting, caching, and SSE states, we avoid introducing a new infrastructure dependency.
* **Low Latency & High Throughput**: Redis operates completely in-memory, providing extremely low enqueue and dequeue latency.
* **Feature Richness**: BullMQ provides native, out-of-the-box support for job delays, parent-child job chains, rate-limited processing, and robust DLQ management.
* **Worker Autoscaling**: Workers can easily scale horizontally by spinning up additional Node/NestJS container replicas connecting to the shared Redis instance.

### Negative Outcomes
* **Memory Constraints**: Since BullMQ queues live in Redis memory, extremely large backlogs can lead to Redis Out-Of-Memory (OOM) errors. We must apply queue limits and TTLs defensively.
* **No Partitioning/Ordering Groups**: BullMQ does not support consumer groups with partitioned message distribution in the way Kafka does.

## Alternatives Considered

### Apache Kafka / Redpanda
* *Why Rejected*: Apache Kafka is the gold standard for distributed commit logs. However, it requires ZooKeeper/KRaft coordination and carries a massive operational overhead. Operating Kafka clusters increases cloud costs, setup complexity, and introduces maintenance overhead that is disproportionate for early-to-mid scale workloads.
