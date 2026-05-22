import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from '../database/prisma.service';
import { DeadLetterService } from './dead-letter.service';
import { FeatureFlagsService } from '../config/feature-flags.service';
import { PiiRedactor } from '../common/utils/pii-redactor';
import { InferenceEventDto } from './dto/inference-event.dto';

@Processor('inference-logs', { concurrency: 5 })
export class IngestionProcessor extends WorkerHost {
  private readonly logger = new Logger(IngestionProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly deadLetterService: DeadLetterService,
    private readonly flags: FeatureFlagsService,
  ) {
    super();
  }

  async process(job: Job<InferenceEventDto, any, string>): Promise<any> {
    const event = job.data;
    
    // Redact PII
    if (this.flags.isPiiRedactionEnabled()) {
      if (event.inputPreview) {
        event.inputPreview = PiiRedactor.redact(event.inputPreview);
      }
      if (event.outputPreview) {
        event.outputPreview = PiiRedactor.redact(event.outputPreview);
      }
    }

    try {
      // Upsert to handle potential duplicates (idempotency)
      await this.prisma.inferenceLog.upsert({
        where: { requestId: event.requestId },
        update: {
          // If we receive the same event again, update its status
          status: event.status,
          latencyMs: event.latencyMs,
          outputTokens: event.outputTokens,
          costEstimate: event.costEstimate,
        },
        create: {
          requestId: event.requestId,
          traceId: event.traceId,
          spanId: event.spanId,
          parentSpanId: event.parentSpanId,
          correlationId: event.correlationId,
          conversationId: event.conversationId,
          sessionId: event.sessionId,
          provider: event.provider,
          model: event.model,
          status: event.status,
          latencyMs: event.latencyMs,
          streaming: event.streaming,
          streamingDurationMs: event.streamingDurationMs,
          timeToFirstTokenMs: event.timeToFirstTokenMs,
          inputTokens: event.inputTokens,
          outputTokens: event.outputTokens,
          costEstimate: event.costEstimate,
          retryCount: event.retryCount,
          circuitBreakerState: event.circuitBreakerState,
          fallbackUsed: event.fallbackUsed,
          fallbackProvider: event.fallbackProvider,
          errorType: event.errorType,
          errorMessage: event.errorMessage,
          inputPreview: event.inputPreview,
          outputPreview: event.outputPreview,
          eventVersion: event.version,
          sampled: event.sampled,
          metadata: (event.metadata as any) || {},
          createdAt: new Date(event.createdAt),
        },
      });
      
      return { success: true };
    } catch (error) {
      this.logger.error(`Error processing event ${event.requestId}`, error);
      throw error; // Will trigger retry mechanism
    }
  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job, error: Error) {
    this.logger.warn(`Job ${job.id} failed attempt ${job.attemptsMade} of ${job.opts.attempts}`);
    if (job.attemptsMade >= (job.opts.attempts || 3)) {
      await this.deadLetterService.handleFailedEvent(job.id!, job.data, error);
    }
  }
}
