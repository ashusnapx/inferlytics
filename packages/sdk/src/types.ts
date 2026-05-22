import { ProviderName, InferenceStatus } from '@inferlytics/shared';

export interface RetryConfig {
  maxRetries: number;
  initialDelayMs: number;
  maxDelayMs: number;
  factor: number;
}

export interface InferlyticsConfig {
  apiKey: string;
  endpoint?: string; // Default: http://localhost:4000/api/v1/ingest
  samplingRate?: number; // 0.0 to 1.0 (default 1.0)
  redactPII?: boolean; // default true
  batchSize?: number; // default 20
  flushIntervalMs?: number; // default 5000ms
  maxQueueSize?: number; // default 1000
  retry?: RetryConfig;
  debug?: boolean;
}

export interface TraceContext {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
}

export interface TelemetryEvent {
  requestId: string;
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  correlationId?: string;
  conversationId?: string;
  sessionId?: string;
  provider: ProviderName;
  model: string;
  status: InferenceStatus;
  latencyMs: number;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  costEstimate?: number;
  streaming: boolean;
  streamingDurationMs?: number;
  timeToFirstTokenMs?: number;
  retryCount?: number;
  fallbackUsed?: boolean;
  fallbackProvider?: ProviderName;
  errorType?: string;
  errorMessage?: string;
  inputPreview?: string;
  outputPreview?: string;
  metadata?: Record<string, any>;
  createdAt: string;
}
