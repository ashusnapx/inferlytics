import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { InferenceEventDto } from './dto/inference-event.dto';

@Injectable()
export class DeadLetterService {
  private readonly logger = new Logger(DeadLetterService.name);

  constructor(private readonly prisma: PrismaService) {}

  async handleFailedEvent(jobId: string, eventData: InferenceEventDto, error: Error) {
    this.logger.error(`Job ${jobId} failed permanently. Moving to DLQ.`, error.stack);
    
    // In a real scenario, this might go to a separate Redis list or DLQ table.
    // For this implementation, we will mark it in the DB if possible, or just log.
    try {
      await this.prisma.inferenceLog.update({
        where: { requestId: eventData.requestId },
        data: {
          status: 'DEAD_LETTER',
          errorMessage: error.message,
          statusChangedAt: new Date(),
        }
      });
    } catch (dbError) {
      this.logger.error(`Failed to update DB for DLQ event ${eventData.requestId}`, dbError);
    }
  }
}
