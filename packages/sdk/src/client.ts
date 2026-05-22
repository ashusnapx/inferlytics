import { InferlyticsConfig, TelemetryEvent, TraceContext } from './types';
import { EventCollector } from './collector';
import { PIIRedactor } from './redactor';
import { EventSampler } from './sampler';
import { EventValidator } from './schema';
import { DistributedTracer } from './tracer';
import { ProviderName, InferenceStatus } from '@inferlytics/shared';

export class InferlyticsSDK {
  private readonly collector: EventCollector;
  private readonly config: Required<InferlyticsConfig>;

  constructor(config: InferlyticsConfig) {
    if (!config.apiKey) {
      throw new Error('[Inferlytics SDK] API Key is required');
    }

    this.config = {
      apiKey: config.apiKey,
      endpoint: config.endpoint ?? 'http://localhost:4000/api/v1/ingest',
      samplingRate: config.samplingRate ?? 1.0,
      redactPII: config.redactPII ?? true,
      batchSize: config.batchSize ?? 20,
      flushIntervalMs: config.flushIntervalMs ?? 5000,
      maxQueueSize: config.maxQueueSize ?? 1000,
      retry: config.retry ?? {
        maxRetries: 3,
        initialDelayMs: 1000,
        maxDelayMs: 10000,
        factor: 2,
      },
      debug: config.debug ?? false,
    };

    this.collector = new EventCollector(
      this.config.apiKey,
      this.config.endpoint,
      this.config.batchSize,
      this.config.flushIntervalMs,
      this.config.maxQueueSize,
      this.config.retry,
      this.config.debug
    );

    if (this.config.debug) {
      console.log('[Inferlytics SDK] Initialized successfully');
    }
  }

  trace(eventParams: Partial<TelemetryEvent>): void {
    const activeContext = DistributedTracer.getContext();

    const traceId = eventParams.traceId ?? activeContext?.traceId ?? DistributedTracer.generateId();
    const spanId = eventParams.spanId ?? activeContext?.spanId ?? DistributedTracer.generateId();
    const parentSpanId = eventParams.parentSpanId ?? activeContext?.parentSpanId;

    // 1. Sampling validation
    if (!EventSampler.shouldSample(this.config.samplingRate, traceId)) {
      if (this.config.debug) {
        console.log(`[Inferlytics SDK] Event with Trace ID ${traceId} bypassed by sampling engine.`);
      }
      return;
    }

    // 2. PII Redaction
    let inputPreview = eventParams.inputPreview;
    let outputPreview = eventParams.outputPreview;

    if (this.config.redactPII) {
      inputPreview = PIIRedactor.redact(inputPreview);
      outputPreview = PIIRedactor.redact(outputPreview);
    }

    // 3. Schema Construction & Validation
    const event: TelemetryEvent = EventValidator.validate({
      requestId: eventParams.requestId ?? DistributedTracer.generateId(),
      traceId,
      spanId,
      parentSpanId,
      correlationId: eventParams.correlationId,
      conversationId: eventParams.conversationId,
      sessionId: eventParams.sessionId,
      provider: eventParams.provider ?? ProviderName.GEMINI,
      model: eventParams.model ?? 'unknown-model',
      status: eventParams.status ?? InferenceStatus.COMPLETED,
      latencyMs: eventParams.latencyMs ?? 0,
      inputTokens: eventParams.inputTokens,
      outputTokens: eventParams.outputTokens,
      totalTokens: eventParams.totalTokens,
      costEstimate: eventParams.costEstimate,
      streaming: eventParams.streaming ?? false,
      streamingDurationMs: eventParams.streamingDurationMs,
      timeToFirstTokenMs: eventParams.timeToFirstTokenMs,
      retryCount: eventParams.retryCount,
      fallbackUsed: eventParams.fallbackUsed,
      fallbackProvider: eventParams.fallbackProvider,
      errorType: eventParams.errorType,
      errorMessage: eventParams.errorMessage,
      inputPreview,
      outputPreview,
      metadata: eventParams.metadata,
      createdAt: eventParams.createdAt ?? new Date().toISOString(),
    });

    // 4. Enqueue into flush pipeline
    this.collector.enqueue(event);
  }

  async flush(): Promise<void> {
    await this.collector.flush();
  }

  shutdown(): void {
    this.collector.shutdown();
  }
}
