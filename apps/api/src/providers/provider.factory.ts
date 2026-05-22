import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import { FeatureFlagsService } from '../config/feature-flags.service';
import { CircuitBreakerService, CircuitState } from './circuit-breaker.service';
import { ILLMProvider } from './provider.interface';
import { GeminiAdapter } from './gemini/gemini.adapter';
import { OpenAiAdapter } from './openai/openai.adapter';
import { AnthropicAdapter } from './anthropic/anthropic.adapter';
import { ProviderName } from '@inferlytics/shared';

@Injectable()
export class ProviderFactory {
  private readonly logger = new Logger(ProviderFactory.name);
  private providers = new Map<ProviderName, ILLMProvider>();

  // Define the fallback chain
  private readonly fallbackChain = [
    ProviderName.GEMINI,
    ProviderName.OPENAI,
    ProviderName.ANTHROPIC,
  ];

  constructor(
    private configService: ConfigService,
    private featureFlags: FeatureFlagsService,
    private circuitBreaker: CircuitBreakerService,
    gemini: GeminiAdapter,
    openai: OpenAiAdapter,
    anthropic: AnthropicAdapter,
  ) {
    this.providers.set(ProviderName.GEMINI, gemini);
    this.providers.set(ProviderName.OPENAI, openai);
    this.providers.set(ProviderName.ANTHROPIC, anthropic);
  }

  getProvider(providerName: ProviderName): ILLMProvider {
    const provider = this.providers.get(providerName);
    if (!provider) {
      throw new Error(`Provider ${providerName} not supported`);
    }
    return provider;
  }

  async getHealthyProvider(preferredProvider: ProviderName): Promise<{ provider: ILLMProvider; isFallback: boolean }> {
    if (!this.featureFlags.isCircuitBreakerEnabled()) {
      const p = this.getProvider(preferredProvider);
      if (!p.isAvailable) throw new HttpException(`Provider ${preferredProvider} not configured`, HttpStatus.SERVICE_UNAVAILABLE);
      return { provider: p, isFallback: false };
    }

    // Try preferred first
    let currentProvider = this.getProvider(preferredProvider);
    if (currentProvider.isAvailable && this.circuitBreaker.getState(preferredProvider) !== CircuitState.OPEN) {
      return { provider: currentProvider, isFallback: false };
    }

    // Follow fallback chain
    for (const pName of this.fallbackChain) {
      if (pName === preferredProvider) continue; // Already tried

      const p = this.getProvider(pName);
      if (p.isAvailable && this.circuitBreaker.getState(pName) !== CircuitState.OPEN) {
        this.logger.warn(`Fallback triggered: using ${pName} instead of ${preferredProvider}`);
        return { provider: p, isFallback: true };
      }
    }

    throw new HttpException('All providers in fallback chain are unavailable', HttpStatus.SERVICE_UNAVAILABLE);
  }

  recordSuccess(providerName: ProviderName) {
    if (this.featureFlags.isCircuitBreakerEnabled()) {
      this.circuitBreaker.recordSuccess(providerName);
    }
  }

  recordFailure(providerName: ProviderName) {
    if (this.featureFlags.isCircuitBreakerEnabled()) {
      this.circuitBreaker.recordFailure(providerName);
    }
  }
}
