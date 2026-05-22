import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class AggregationCronService {
  private readonly logger = new Logger(AggregationCronService.name);

  constructor(private readonly prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_HOUR)
  async refreshMaterializedViews() {
    this.logger.log('Starting hourly refresh of materialized views');
    try {
      // Execute raw SQL to refresh materialized views defined in DB initialization
      await this.prisma.$executeRaw`REFRESH MATERIALIZED VIEW CONCURRENTLY "hourly_inference_stats"`;
      this.logger.log('Successfully refreshed hourly_inference_stats');
    } catch (error) {
      // May fail if view doesn't exist yet or not setup for concurrent refresh
      const errMsg = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Failed to refresh materialized view (might not be created yet): ${errMsg}`);
    }
  }
}
