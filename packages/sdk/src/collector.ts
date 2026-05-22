import { TelemetryEvent, RetryConfig } from './types';
import { retryWithBackoff } from './retry';

export class EventCollector {
  private queue: TelemetryEvent[] = [];
  private flushTimer: NodeJS.Timeout | null = null;
  
  private currentBatchSize: number;
  private isFlushing = false;

  constructor(
    private readonly apiKey: string,
    private readonly endpoint: string,
    private readonly maxBatchSize: number = 20,
    private readonly flushIntervalMs: number = 5000,
    private readonly maxQueueSize: number = 1000,
    private readonly retryConfig?: Partial<RetryConfig>,
    private readonly debug = false
  ) {
    this.currentBatchSize = this.maxBatchSize;
    this.startInterval();
  }

  enqueue(event: TelemetryEvent): void {
    if (this.queue.length >= this.maxQueueSize) {
      if (this.debug) {
        console.warn(`[Inferlytics SDK] Queue limit of ${this.maxQueueSize} reached. Dropping oldest event.`);
      }
      this.queue.shift(); // Evict oldest log to protect system memory
    }
    
    this.queue.push(event);

    if (this.queue.length >= this.currentBatchSize) {
      this.flush();
    }
  }

  private startInterval(): void {
    this.flushTimer = setInterval(() => {
      this.flush();
    }, this.flushIntervalMs);
  }

  async flush(): Promise<void> {
    if (this.isFlushing || this.queue.length === 0) return;
    this.isFlushing = true;

    // Grab the current chunk of events to process
    const size = Math.min(this.queue.length, this.currentBatchSize);
    const batch = this.queue.slice(0, size);

    if (this.debug) {
      console.log(`[Inferlytics SDK] Flushing batch of ${batch.length} events...`);
    }

    try {
      await retryWithBackoff(
        async () => {
          const res = await fetch(this.endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${this.apiKey}`,
              'X-Inferlytics-SDK': 'node/v0.1.0'
            },
            body: JSON.stringify({
              events: batch,
            }),
          });

          if (!res.ok) {
            throw new Error(`Ingest server returned status: ${res.status}`);
          }
        },
        this.retryConfig,
        (error, attempt) => {
          if (this.debug) {
            console.warn(`[Inferlytics SDK] Ingestion attempt ${attempt} failed: ${error.message}. Retrying...`);
          }
        }
      );

      // Successfully processed the batch
      this.queue.splice(0, size);
      
      // Adaptive batching: scale batch sizes back up slowly when healthy
      if (this.currentBatchSize < this.maxBatchSize) {
        this.currentBatchSize = Math.min(this.currentBatchSize + 2, this.maxBatchSize);
        if (this.debug) {
          console.log(`[Inferlytics SDK] Ingestion healthy. Scaling batch size up to ${this.currentBatchSize}`);
        }
      }
    } catch (err) {
      console.error('[Inferlytics SDK] Critical failure: batch ingestion failed after max retries.', err);
      
      // Adaptive batching: throttle back batch sizes on network issues
      this.currentBatchSize = Math.max(Math.round(this.currentBatchSize / 2), 5);
      if (this.debug) {
        console.warn(`[Inferlytics SDK] Throttling batch size down to ${this.currentBatchSize} due to ingestion error.`);
      }
    } finally {
      this.isFlushing = false;
    }
  }

  shutdown(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }
    // Attempt one final flush of all remaining events in the buffer
    this.flush();
  }
}
