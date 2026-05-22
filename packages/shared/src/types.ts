// ============================================================
// Inference Lifecycle State Machine
// ============================================================
// Every inference request transitions through defined states.
// This enables retries, recovery, analytics, and replay.
// ============================================================

export enum InferenceStatus {
  QUEUED = 'QUEUED',
  PROCESSING = 'PROCESSING',
  STREAMING = 'STREAMING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  TIMEOUT = 'TIMEOUT',
  DEAD_LETTER = 'DEAD_LETTER',
}

export enum ProviderName {
  GEMINI = 'gemini',
  OPENAI = 'openai',
  ANTHROPIC = 'anthropic',
}

export enum MessageRole {
  USER = 'user',
  ASSISTANT = 'assistant',
  SYSTEM = 'system',
}

export enum CircuitState {
  CLOSED = 'CLOSED',
  OPEN = 'OPEN',
  HALF_OPEN = 'HALF_OPEN',
}

// ============================================================
// Distributed Tracing
// ============================================================

export interface TraceContext {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  baggage?: Record<string, string>;
}

// ============================================================
// Inference Types
// ============================================================

export interface InferenceParams {
  conversationId?: string;
  sessionId?: string;
  provider: ProviderName;
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  stream?: boolean;
  systemPrompt?: string;
  traceContext?: TraceContext;
}

export interface InferenceResult {
  content: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  latencyMs: number;
  model: string;
  provider: ProviderName;
  costEstimate: number;
  finishReason?: string;
}

export interface StreamChunk {
  content: string;
  done: boolean;
  tokenCount?: number;
  metadata?: Record<string, unknown>;
}

export interface InferenceError {
  type: string;
  message: string;
  retryable: boolean;
  statusCode?: number;
  provider?: ProviderName;
}

// ============================================================
// Inference Event (SDK → Ingestion API)
// ============================================================

export interface InferenceEvent {
  version: 'v1';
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
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  costEstimate: number;
  streaming: boolean;
  streamingDurationMs?: number;
  timeToFirstTokenMs?: number;
  retryCount: number;
  circuitBreakerState?: CircuitState;
  fallbackUsed: boolean;
  fallbackProvider?: ProviderName;
  errorType?: string;
  errorMessage?: string;
  inputPreview?: string;
  outputPreview?: string;
  sampled: boolean;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

// ============================================================
// Chat Types
// ============================================================

export interface ChatMessage {
  role: MessageRole;
  content: string;
}

export interface Message {
  id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  tokenCount?: number;
  model?: string;
  latencyMs?: number;
  createdAt: string;
}

export interface Conversation {
  id: string;
  title?: string;
  sessionId: string;
  messageCount: number;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  messages?: Message[];
}

export interface CreateConversationRequest {
  title?: string;
  sessionId: string;
}

export interface SendMessageRequest {
  content: string;
  model?: string;
  provider?: ProviderName;
  stream?: boolean;
}

// ============================================================
// API Response Envelopes
// ============================================================

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    requestId: string;
    traceId: string;
    timestamp: string;
  };
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    requestId: string;
    traceId: string;
    timestamp: string;
  };
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

// ============================================================
// Analytics Types
// ============================================================

export enum TimeRange {
  ONE_HOUR = '1h',
  SIX_HOURS = '6h',
  TWENTY_FOUR_HOURS = '24h',
  SEVEN_DAYS = '7d',
  THIRTY_DAYS = '30d',
}

export interface AnalyticsOverview {
  totalRequests: number;
  totalRequestsDelta: number;
  p50Latency: number;
  p95Latency: number;
  p99Latency: number;
  latencyDelta: number;
  totalCost: number;
  costDelta: number;
  errorRate: number;
  errorRateDelta: number;
  totalTokens: number;
  activeConversations: number;
  avgTimeToFirstToken: number;
}

export interface TimeSeriesDataPoint {
  timestamp: string;
  value: number;
}

export interface LatencyDataPoint {
  timestamp: string;
  p50: number;
  p95: number;
  p99: number;
}

export interface ProviderDistribution {
  provider: string;
  count: number;
  percentage: number;
  totalCost: number;
}

export interface StatusDistribution {
  status: InferenceStatus;
  count: number;
  percentage: number;
}

export interface CostBreakdown {
  timestamp: string;
  provider: string;
  cost: number;
  requests: number;
  avgCostPerRequest: number;
}

export interface QueueStats {
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
  deadLetterCount: number;
}

export interface LiveActivityEvent {
  id: string;
  timestamp: string;
  status: InferenceStatus;
  provider: string;
  model: string;
  latencyMs?: number;
  costEstimate?: number;
  errorMessage?: string;
  fallbackUsed: boolean;
}

// ============================================================
// Provider Config
// ============================================================

export interface ProviderModelConfig {
  provider: ProviderName;
  model: string;
  displayName: string;
  inputCostPer1kTokens: number;
  outputCostPer1kTokens: number;
  maxContextLength: number;
  supportsStreaming: boolean;
}

export interface CircuitBreakerConfig {
  failureThreshold: number;
  resetTimeoutMs: number;
  halfOpenMaxAttempts: number;
  monitorWindowMs: number;
}

// ============================================================
// Feature Flags
// ============================================================

export interface FeatureFlags {
  enableStreaming: boolean;
  enableCostTracking: boolean;
  enableAnalytics: boolean;
  enablePiiRedaction: boolean;
  enableCircuitBreaker: boolean;
  enableSampling: boolean;
}

// ============================================================
// Prompt Versioning
// ============================================================

export interface PromptTemplate {
  id: string;
  name: string;
  description?: string;
  currentVersion: number;
  createdAt: string;
  updatedAt: string;
}

export interface PromptVersion {
  id: string;
  templateId: string;
  version: number;
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  topP: number;
  model?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}
