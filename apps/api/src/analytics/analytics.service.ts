import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getKpis() {
    // Basic implementation for dashboard KPIs
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalRequests, errors, tokens, costs] = await Promise.all([
      this.prisma.inferenceLog.count({ where: { createdAt: { gte: today } } }),
      this.prisma.inferenceLog.count({ where: { createdAt: { gte: today }, status: 'FAILED' } }),
      this.prisma.inferenceLog.aggregate({
        where: { createdAt: { gte: today } },
        _sum: { totalTokens: true },
      }),
      this.prisma.inferenceLog.aggregate({
        where: { createdAt: { gte: today } },
        _sum: { costEstimate: true },
      }),
    ]);

    const errorRate = totalRequests > 0 ? (errors / totalRequests) * 100 : 0;

    return {
      totalRequests,
      errorRate: Number(errorRate.toFixed(2)),
      totalTokens: tokens._sum.totalTokens || 0,
      totalCost: costs._sum.costEstimate || 0,
    };
  }

  async getLatencyPercentiles() {
    // In PostgreSQL this would normally use percentile_cont()
    // For simplicity with Prisma raw query:
    const data = await this.prisma.$queryRaw`
      SELECT 
        percentile_cont(0.50) WITHIN GROUP (ORDER BY "latency_ms") as p50,
        percentile_cont(0.95) WITHIN GROUP (ORDER BY "latency_ms") as p95,
        percentile_cont(0.99) WITHIN GROUP (ORDER BY "latency_ms") as p99
      FROM "inference_logs"
      WHERE "status" = 'COMPLETED'
    `;
    
    const row: any = Array.isArray(data) ? data[0] : {};
    return {
      p50: Number(row?.p50 || 0),
      p95: Number(row?.p95 || 0),
      p99: Number(row?.p99 || 0),
    };
  }

  async getProviderDistribution() {
    const data = await this.prisma.inferenceLog.groupBy({
      by: ['provider'],
      _count: { provider: true },
    });
    
    return data.map(d => ({
      provider: d.provider,
      count: d._count.provider,
    }));
  }

  async getStatusDistribution() {
    const data = await this.prisma.inferenceLog.groupBy({
      by: ['status'],
      _count: { status: true },
    });
    
    return data.map(d => ({
      status: d.status,
      count: d._count.status,
    }));
  }
}
