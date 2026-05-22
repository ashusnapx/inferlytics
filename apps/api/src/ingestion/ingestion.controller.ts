import { Controller, Post, Body, HttpCode, HttpStatus, UsePipes } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { IngestionService } from './ingestion.service';
import { InferenceEventDto, InferenceEventSchema } from './dto/inference-event.dto';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';

@ApiTags('Ingestion')
@Controller('ingest')
export class IngestionController {
  constructor(private readonly ingestionService: IngestionService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Ingest an inference telemetry event from SDK' })
  @ApiResponse({ status: 202, description: 'Event accepted for processing' })
  @UsePipes(new ZodValidationPipe(InferenceEventSchema))
  async ingestEvent(@Body() dto: InferenceEventDto) {
    await this.ingestionService.ingestEvent(dto);
    return { success: true, message: 'Accepted' };
  }
}
