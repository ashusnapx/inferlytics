import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { CostAnalyticsService } from './cost-analytics.service';
import { AggregationCronService } from './aggregation.cron';

@Module({
  imports: [ScheduleModule.forRoot()],
  controllers: [AnalyticsController],
  providers: [AnalyticsService, CostAnalyticsService, AggregationCronService],
})
export class AnalyticsModule {}
