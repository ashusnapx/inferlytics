import { Injectable } from '@nestjs/common';
import { ConfigService } from './config.service';

@Injectable()
export class FeatureFlagsService {
  constructor(private readonly configService: ConfigService) {}

  isEnabled(flag: string): boolean {
    const flagKey = `ENABLE_${flag.toUpperCase()}` as any;
    try {
      return this.configService.get(flagKey) === true;
    } catch {
      return false; // Default safe fallback
    }
  }

  isStreamingEnabled(): boolean {
    return this.configService.get('ENABLE_STREAMING');
  }

  isCostTrackingEnabled(): boolean {
    return this.configService.get('ENABLE_COST_TRACKING');
  }

  isAnalyticsEnabled(): boolean {
    return this.configService.get('ENABLE_ANALYTICS');
  }

  isPiiRedactionEnabled(): boolean {
    return this.configService.get('ENABLE_PII_REDACTION');
  }

  isCircuitBreakerEnabled(): boolean {
    return this.configService.get('ENABLE_CIRCUIT_BREAKER');
  }

  isSamplingEnabled(): boolean {
    return this.configService.get('ENABLE_SAMPLING');
  }
}
