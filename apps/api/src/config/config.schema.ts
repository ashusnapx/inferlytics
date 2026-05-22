import { z } from 'zod';

export const configSchema = z.object({
  NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  APP_PORT: z.string().transform(Number).default('4000'),
  WEB_PORT: z.string().transform(Number).default('3000'),
  
  DATABASE_URL: z.string().url(),
  DATABASE_DIRECT_URL: z.string().url().optional(),
  
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.string().transform(Number).default('6379'),
  REDIS_PASSWORD: z.string().optional(),
  
  GEMINI_API_KEY: z.string().min(1, 'Gemini API key is required'),
  OPENAI_API_KEY: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().optional(),
  
  DEFAULT_PROVIDER: z.string().default('gemini'),
  DEFAULT_MODEL: z.string().default('gemini-2.5-flash'),
  
  ENABLE_STREAMING: z.string().transform((v) => v === 'true').default('true'),
  ENABLE_COST_TRACKING: z.string().transform((v) => v === 'true').default('true'),
  ENABLE_ANALYTICS: z.string().transform((v) => v === 'true').default('true'),
  ENABLE_PII_REDACTION: z.string().transform((v) => v === 'true').default('true'),
  ENABLE_CIRCUIT_BREAKER: z.string().transform((v) => v === 'true').default('true'),
  ENABLE_SAMPLING: z.string().transform((v) => v === 'true').default('false'),
  
  SAMPLING_RATE_SUCCESS: z.string().transform(Number).default('1.0'),
  SAMPLING_RATE_ERROR: z.string().transform(Number).default('1.0'),
  SAMPLING_RATE_SLOW: z.string().transform(Number).default('1.0'),
  
  CB_FAILURE_THRESHOLD: z.string().transform(Number).default('5'),
  CB_RESET_TIMEOUT_MS: z.string().transform(Number).default('30000'),
  CB_MONITOR_WINDOW_MS: z.string().transform(Number).default('60000'),
  
  INGESTION_BATCH_MIN: z.string().transform(Number).default('5'),
  INGESTION_BATCH_MAX: z.string().transform(Number).default('100'),
  INGESTION_FLUSH_INTERVAL_MS: z.string().transform(Number).default('500'),
  
  RATE_LIMIT_PER_IP: z.string().transform(Number).default('100'),
  RATE_LIMIT_PER_SESSION: z.string().transform(Number).default('60'),
  RATE_LIMIT_PER_PROVIDER: z.string().transform(Number).default('200'),
  
  RETENTION_RAW_LOGS_DAYS: z.string().transform(Number).default('30'),
  RETENTION_HOURLY_AGGREGATES_DAYS: z.string().transform(Number).default('90'),
  RETENTION_DAILY_AGGREGATES_DAYS: z.string().transform(Number).default('365'),
  
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
});

export type Config = z.infer<typeof configSchema>;
