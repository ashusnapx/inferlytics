import { InferenceParams, InferenceResult, StreamChunk, ProviderName } from '@inferlytics/shared';

export interface ILLMProvider {
  readonly name: ProviderName;
  readonly isAvailable: boolean;

  generate(params: InferenceParams): Promise<InferenceResult>;
  generateStream(params: InferenceParams): AsyncGenerator<StreamChunk, void, unknown>;
  healthCheck(): Promise<boolean>;
}
