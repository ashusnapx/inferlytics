import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';
import { ConfigService } from '../../config/config.service';
import { ILLMProvider } from '../provider.interface';
import { InferenceParams, InferenceResult, StreamChunk, ProviderName } from '@inferlytics/shared';
import { CostCalculatorService } from '../cost-calculator.service';

@Injectable()
export class GeminiAdapter implements ILLMProvider {
  private readonly logger = new Logger(GeminiAdapter.name);
  readonly name = ProviderName.GEMINI;
  private client: GoogleGenAI;

  constructor(
    private configService: ConfigService,
    private costCalculator: CostCalculatorService,
  ) {
    this.client = new GoogleGenAI({
      apiKey: this.configService.get('GEMINI_API_KEY'),
    });
  }

  get isAvailable(): boolean {
    return !!this.configService.get('GEMINI_API_KEY');
  }

  private mapMessages(messages: any[]) {
    return messages.map(m => ({
      role: m.role === 'assistant' ? 'model' : m.role,
      parts: [{ text: m.content }],
    }));
  }

  async generate(params: InferenceParams): Promise<InferenceResult> {
    const start = performance.now();
    try {
      const response = await this.client.models.generateContent({
        model: params.model,
        contents: this.mapMessages(params.messages),
        config: {
          systemInstruction: params.systemPrompt ? { role: 'system', parts: [{ text: params.systemPrompt }] } : undefined,
          temperature: params.temperature,
          maxOutputTokens: params.maxTokens,
          topP: params.topP,
        }
      });

      const latencyMs = Math.round(performance.now() - start);
      const inputTokens = response.usageMetadata?.promptTokenCount || 0;
      const outputTokens = response.usageMetadata?.candidatesTokenCount || 0;

      return {
        content: response.text || '',
        inputTokens,
        outputTokens,
        totalTokens: inputTokens + outputTokens,
        latencyMs,
        model: params.model,
        provider: this.name,
        costEstimate: this.costCalculator.calculate(params.model, inputTokens, outputTokens),
        finishReason: response.candidates?.[0]?.finishReason,
      };
    } catch (error: any) {
      this.logger.error(`Gemini generate error: ${error.message}`, error.stack);
      throw error;
    }
  }

  async *generateStream(params: InferenceParams): AsyncGenerator<StreamChunk, void, unknown> {
    try {
      const responseStream = await this.client.models.generateContentStream({
        model: params.model,
        contents: this.mapMessages(params.messages),
        config: {
          systemInstruction: params.systemPrompt ? { role: 'system', parts: [{ text: params.systemPrompt }] } : undefined,
          temperature: params.temperature,
          maxOutputTokens: params.maxTokens,
          topP: params.topP,
        }
      });

      for await (const chunk of responseStream) {
        yield {
          content: chunk.text || '',
          done: false,
        };
      }
      
      // We don't get total tokens easily from the stream chunks in the current SDK without aggregating
      // The caller will need to estimate or we can fetch a full token count call if needed
      yield {
        content: '',
        done: true,
      };
      
    } catch (error: any) {
      this.logger.error(`Gemini generateStream error: ${error.message}`, error.stack);
      throw error;
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: 'Hi',
      });
      return true;
    } catch {
      return false;
    }
  }
}
