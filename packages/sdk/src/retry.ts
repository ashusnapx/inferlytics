import { RetryConfig } from './types';

const DEFAULT_RETRY: RetryConfig = {
  maxRetries: 3,
  initialDelayMs: 1000,
  maxDelayMs: 10000,
  factor: 2,
};

export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  config: Partial<RetryConfig> = {},
  onRetry?: (error: any, attempt: number) => void
): Promise<T> {
  const mergedConfig = { ...DEFAULT_RETRY, ...config };
  let attempt = 0;

  while (true) {
    try {
      return await fn();
    } catch (error) {
      attempt++;
      if (attempt > mergedConfig.maxRetries) {
        throw error;
      }

      if (onRetry) {
        onRetry(error, attempt);
      }

      // Calculate exponential delay: initialDelay * factor^(attempt-1)
      const delay = Math.min(
        mergedConfig.initialDelayMs * Math.pow(mergedConfig.factor, attempt - 1),
        mergedConfig.maxDelayMs
      );

      // Add full random jitter (0 to delay) to prevent cluster synchronization storm
      const jitter = Math.random() * delay;

      await new Promise((resolve) => setTimeout(resolve, jitter));
    }
  }
}
