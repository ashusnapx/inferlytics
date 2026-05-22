// ============================================================
// Cost Table — Per-model pricing (as of 2025)
// ============================================================
// Prices in USD per 1,000 tokens.
// Source: Official provider pricing pages.
// ============================================================

import { ProviderModelConfig, ProviderName } from './types';

export const MODEL_CONFIGS: Record<string, ProviderModelConfig> = {
  'gemini-2.5-pro': {
    provider: ProviderName.GEMINI,
    model: 'gemini-2.5-pro',
    displayName: 'Gemini 2.5 Pro',
    inputCostPer1kTokens: 0.00125,
    outputCostPer1kTokens: 0.005,
    maxContextLength: 1_048_576,
    supportsStreaming: true,
  },
  'gemini-2.5-flash': {
    provider: ProviderName.GEMINI,
    model: 'gemini-2.5-flash',
    displayName: 'Gemini 2.5 Flash',
    inputCostPer1kTokens: 0.000075,
    outputCostPer1kTokens: 0.0003,
    maxContextLength: 1_048_576,
    supportsStreaming: true,
  },
  'gpt-4o': {
    provider: ProviderName.OPENAI,
    model: 'gpt-4o',
    displayName: 'GPT-4o',
    inputCostPer1kTokens: 0.0025,
    outputCostPer1kTokens: 0.01,
    maxContextLength: 128_000,
    supportsStreaming: true,
  },
  'claude-sonnet-4-20250514': {
    provider: ProviderName.ANTHROPIC,
    model: 'claude-sonnet-4-20250514',
    displayName: 'Claude Sonnet 4',
    inputCostPer1kTokens: 0.003,
    outputCostPer1kTokens: 0.015,
    maxContextLength: 200_000,
    supportsStreaming: true,
  },
};

/**
 * Calculate cost estimate for a given model and token counts.
 * Returns cost in USD.
 */
export function estimateCost(
  model: string,
  inputTokens: number,
  outputTokens: number,
): number {
  const config = MODEL_CONFIGS[model];
  if (!config) return 0;

  const inputCost = (inputTokens / 1000) * config.inputCostPer1kTokens;
  const outputCost = (outputTokens / 1000) * config.outputCostPer1kTokens;

  return Math.round((inputCost + outputCost) * 1_000_000) / 1_000_000; // 6 decimal precision
}

/**
 * SLO threshold constants
 */
export const SLO = {
  AVAILABILITY_TARGET: 0.999, // 99.9%
  INGESTION_LATENCY_P95_MS: 500,
  INGESTION_ENQUEUE_P95_MS: 50,
  DASHBOARD_FRESHNESS_SEC: 60,
  TIME_TO_FIRST_TOKEN_P50_MS: 500,
  ERROR_RATE_THRESHOLD: 0.01, // 1%
  DLQ_DEPTH_MAX: 10,
} as const;

/**
 * Default feature flag values by environment
 */
export const DEFAULT_FEATURE_FLAGS = {
  development: {
    enableStreaming: true,
    enableCostTracking: true,
    enableAnalytics: true,
    enablePiiRedaction: false,
    enableCircuitBreaker: true,
    enableSampling: false,
  },
  staging: {
    enableStreaming: true,
    enableCostTracking: true,
    enableAnalytics: true,
    enablePiiRedaction: true,
    enableCircuitBreaker: true,
    enableSampling: true,
  },
  production: {
    enableStreaming: true,
    enableCostTracking: true,
    enableAnalytics: true,
    enablePiiRedaction: true,
    enableCircuitBreaker: true,
    enableSampling: true,
  },
} as const;
