import { AsyncLocalStorage } from 'async_hooks';
import { TraceContext } from './types';

export class DistributedTracer {
  private static readonly contextStorage = new AsyncLocalStorage<TraceContext>();

  static runWithContext<T>(context: TraceContext, fn: () => T): T {
    return this.contextStorage.run(context, fn);
  }

  static getContext(): TraceContext | undefined {
    return this.contextStorage.getStore();
  }

  static generateId(): string {
    return crypto.randomUUID();
  }

  static createChildContext(): TraceContext {
    const parent = this.getContext();
    const traceId = parent?.traceId ?? this.generateId();
    const spanId = this.generateId();
    
    return {
      traceId,
      spanId,
      parentSpanId: parent?.spanId,
    };
  }
}
