import { Injectable } from '@nestjs/common';
import { ILLMProvider } from '../provider.interface';
import { InferenceParams, InferenceResult, StreamChunk, ProviderName } from '@inferlytics/shared';

@Injectable()
export class OpenAiAdapter implements ILLMProvider {
  readonly name = ProviderName.OPENAI;
  
  get isAvailable(): boolean {
    return false; // Stub
  }

  async generate(params: InferenceParams): Promise<InferenceResult> {
    throw new Error('OpenAI adapter is a stub');
  }

  async *generateStream(params: InferenceParams): AsyncGenerator<StreamChunk, void, unknown> {
    throw new Error('OpenAI adapter is a stub');
  }

  async healthCheck(): Promise<boolean> {
    return false;
  }
}
