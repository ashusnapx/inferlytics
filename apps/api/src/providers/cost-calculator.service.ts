import { Injectable } from '@nestjs/common';
import { estimateCost } from '@inferlytics/shared';

@Injectable()
export class CostCalculatorService {
  calculate(model: string, inputTokens: number, outputTokens: number): number {
    return estimateCost(model, inputTokens, outputTokens);
  }
}
