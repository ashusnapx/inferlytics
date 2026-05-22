import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { InferenceEventDto } from './dto/inference-event.dto';
import { SamplingEngine } from '../common/utils/sampling';
import { ConfigService } from '../config/config.service';
import { FeatureFlagsService } from '../config/feature-flags.service';

@Injectable()
export class IngestionService {
  private readonly logger = new Logger(IngestionService.name);

  constructor(
    @InjectQueue('inference-logs') private readonly queue: Queue,
    private readonly config: ConfigService,
    private readonly flags: FeatureFlagsService,
  ) {}

  async ingestEvent(event: InferenceEventDto) {
    // 1. Sampling logic
    if (this.flags.isSamplingEnabled()) {
      const shouldSample = SamplingEngine.shouldSample(
        event.status,
        event.latencyMs,
        {
          successRate: this.config.get('SAMPLING_RATE_SUCCESS'),
          errorRate: this.config.get('SAMPLING_RATE_ERROR'),
          slowRate: this.config.get('SAMPLING_RATE_SLOW'),
          slowThresholdMs: 2000,
        }
      );

      if (!shouldSample) {
        // Drop the event if it doesn't pass sampling
        return;
      }
    }

    // 2. Enqueue for async processing
    await this.queue.add('process-event', event, {
      jobId: event.requestId, // Deduplication via jobId
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
      removeOnComplete: true,
      removeOnFail: false, // Keep failed jobs so we can DLQ them manually
    });
  }
}
