import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '../config/config.service';

export enum CircuitState {
  CLOSED,
  OPEN,
  HALF_OPEN,
}

@Injectable()
export class CircuitBreakerService {
  private readonly logger = new Logger(CircuitBreakerService.name);
  
  private states = new Map<string, CircuitState>();
  private failureCounts = new Map<string, number>();
  private nextAttemptTimestamps = new Map<string, number>();

  constructor(private readonly config: ConfigService) {}

  getState(provider: string): CircuitState {
    const state = this.states.get(provider) ?? CircuitState.CLOSED;
    
    if (state === CircuitState.OPEN) {
      const nextAttempt = this.nextAttemptTimestamps.get(provider) || 0;
      if (Date.now() >= nextAttempt) {
        this.states.set(provider, CircuitState.HALF_OPEN);
        this.logger.warn(`Circuit for ${provider} transitioning to HALF_OPEN`);
        return CircuitState.HALF_OPEN;
      }
    }
    
    return state;
  }

  recordSuccess(provider: string): void {
    if (this.states.get(provider) === CircuitState.HALF_OPEN) {
      this.logger.log(`Circuit for ${provider} transitioning to CLOSED`);
    }
    this.states.set(provider, CircuitState.CLOSED);
    this.failureCounts.set(provider, 0);
  }

  recordFailure(provider: string): void {
    const currentFailures = (this.failureCounts.get(provider) || 0) + 1;
    this.failureCounts.set(provider, currentFailures);
    
    const threshold = this.config.get('CB_FAILURE_THRESHOLD');
    
    if (currentFailures >= threshold && this.getState(provider) === CircuitState.CLOSED) {
      this.states.set(provider, CircuitState.OPEN);
      const timeout = this.config.get('CB_RESET_TIMEOUT_MS');
      this.nextAttemptTimestamps.set(provider, Date.now() + timeout);
      this.logger.error(`Circuit for ${provider} transitioning to OPEN. Next attempt in ${timeout}ms`);
    }
  }
}
