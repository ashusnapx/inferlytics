import { Module } from '@nestjs/common';
import { ProviderFactory } from './provider.factory';
import { CircuitBreakerService } from './circuit-breaker.service';
import { CostCalculatorService } from './cost-calculator.service';
import { GeminiAdapter } from './gemini/gemini.adapter';
import { OpenAiAdapter } from './openai/openai.adapter';
import { AnthropicAdapter } from './anthropic/anthropic.adapter';

@Module({
  providers: [
    ProviderFactory,
    CircuitBreakerService,
    CostCalculatorService,
    GeminiAdapter,
    OpenAiAdapter,
    AnthropicAdapter,
  ],
  exports: [ProviderFactory, CircuitBreakerService, CostCalculatorService],
})
export class ProviderModule {}
