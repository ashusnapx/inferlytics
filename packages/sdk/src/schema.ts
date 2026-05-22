import { TelemetryEvent } from './types';
import { ProviderName, InferenceStatus } from '@inferlytics/shared';

export class EventValidator {
  static validate(event: Partial<TelemetryEvent>): TelemetryEvent {
    if (!event.requestId) throw new Error('Missing field: requestId');
    if (!event.traceId) throw new Error('Missing field: traceId');
    if (!event.spanId) throw new Error('Missing field: spanId');
    if (!event.provider || !Object.values(ProviderName).includes(event.provider as ProviderName)) {
      throw new Error(`Invalid provider: ${event.provider}`);
    }
    if (!event.model) throw new Error('Missing field: model');
    if (!event.status || !Object.values(InferenceStatus).includes(event.status as InferenceStatus)) {
      throw new Error(`Invalid status: ${event.status}`);
    }
    if (event.latencyMs === undefined || event.latencyMs < 0) {
      throw new Error(`Invalid latencyMs: ${event.latencyMs}`);
    }

    return {
      requestId: event.requestId,
      traceId: event.traceId,
      spanId: event.spanId,
      parentSpanId: event.parentSpanId,
      correlationId: event.correlationId,
      conversationId: event.conversationId,
      sessionId: event.sessionId,
      provider: event.provider as ProviderName,
      model: event.model,
      status: event.status as InferenceStatus,
      latencyMs: event.latencyMs,
      inputTokens: event.inputTokens ?? 0,
      outputTokens: event.outputTokens ?? 0,
      totalTokens: event.totalTokens ?? (event.inputTokens ?? 0) + (event.outputTokens ?? 0),
      costEstimate: event.costEstimate ?? 0,
      streaming: event.streaming ?? false,
      streamingDurationMs: event.streamingDurationMs,
      timeToFirstTokenMs: event.timeToFirstTokenMs,
      retryCount: event.retryCount ?? 0,
      fallbackUsed: event.fallbackUsed ?? false,
      fallbackProvider: event.fallbackProvider as ProviderName | undefined,
      errorType: event.errorType,
      errorMessage: event.errorMessage,
      inputPreview: event.inputPreview,
      outputPreview: event.outputPreview,
      metadata: event.metadata ?? {},
      createdAt: event.createdAt ?? new Date().toISOString(),
    };
  }
}
