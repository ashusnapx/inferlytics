import { Injectable } from '@nestjs/common';
import { ILLMProvider } from '../provider.interface';
import { InferenceParams, InferenceResult, StreamChunk, ProviderName } from '@inferlytics/shared';

@Injectable()
export class AnthropicAdapter implements ILLMProvider {
  readonly name = ProviderName.ANTHROPIC;
  
  get isAvailable(): boolean {
    return false; // Stub
  }

  async generate(params: InferenceParams): Promise<InferenceResult> {
    throw new Error('Anthropic adapter is a stub');
  }

  async *generateStream(params: InferenceParams): AsyncGenerator<StreamChunk, void, unknown> {
    throw new Error('Anthropic adapter is a stub');
  }

  async healthCheck(): Promise<boolean> {
    return false;
  }
}
