import { z } from 'zod';
import { InferenceStatus, ProviderName, CircuitState } from '@inferlytics/shared';

export const InferenceEventSchema = z.object({
  version: z.literal('v1'),
  requestId: z.string().uuid(),
  traceId: z.string().uuid(),
  spanId: z.string().uuid(),
  parentSpanId: z.string().uuid().optional(),
  correlationId: z.string().uuid().optional(),
  conversationId: z.string().uuid().optional(),
  sessionId: z.string().uuid().optional(),
  provider: z.nativeEnum(ProviderName),
  model: z.string(),
  status: z.nativeEnum(InferenceStatus),
  latencyMs: z.number().int().min(0),
  inputTokens: z.number().int().min(0).default(0),
  outputTokens: z.number().int().min(0).default(0),
  totalTokens: z.number().int().min(0).default(0),
  costEstimate: z.number().min(0).default(0),
  streaming: z.boolean(),
  streamingDurationMs: z.number().int().min(0).optional(),
  timeToFirstTokenMs: z.number().int().min(0).optional(),
  retryCount: z.number().int().min(0).default(0),
  circuitBreakerState: z.nativeEnum(CircuitState).optional(),
  fallbackUsed: z.boolean().default(false),
  fallbackProvider: z.nativeEnum(ProviderName).optional(),
  errorType: z.string().optional(),
  errorMessage: z.string().optional(),
  inputPreview: z.string().max(500).optional(),
  outputPreview: z.string().max(500).optional(),
  sampled: z.boolean().default(true),
  metadata: z.record(z.unknown()).optional(),
  createdAt: z.string().datetime(),
});

export type InferenceEventDto = z.infer<typeof InferenceEventSchema>;
