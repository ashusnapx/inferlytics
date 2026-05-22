import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class CostAnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getCostOverTime(intervalStr: string = '1 hour') {
    // Raw SQL for time-bucketing
    const data = await this.prisma.$queryRaw`
      SELECT 
        date_trunc('hour', "created_at") as time_bucket,
        provider,
        SUM("cost_estimate") as cost
      FROM "inference_logs"
      WHERE "created_at" >= NOW() - INTERVAL '7 days'
      GROUP BY time_bucket, provider
      ORDER BY time_bucket ASC
    `;
    return data;
  }
}
