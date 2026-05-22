import { InferenceStatus } from '@inferlytics/shared';

export interface SamplingConfig {
  successRate: number; // 0.0 to 1.0
  errorRate: number;   // 0.0 to 1.0
  slowRate: number;    // 0.0 to 1.0
  slowThresholdMs: number;
}

export class SamplingEngine {
  static shouldSample(
    status: InferenceStatus,
    latencyMs: number,
    config: SamplingConfig
  ): boolean {
    // Errors
    if (status === InferenceStatus.FAILED || status === InferenceStatus.TIMEOUT) {
      return Math.random() <= config.errorRate;
    }

    // Slow requests
    if (latencyMs > config.slowThresholdMs) {
      return Math.random() <= config.slowRate;
    }

    // Success (default)
    return Math.random() <= config.successRate;
  }
}
