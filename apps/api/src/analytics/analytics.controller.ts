import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { CostAnalyticsService } from './cost-analytics.service';

@ApiTags('Analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(
    private readonly analyticsService: AnalyticsService,
    private readonly costAnalyticsService: CostAnalyticsService,
  ) {}

  @Get('kpis')
  @ApiOperation({ summary: 'Get high-level KPIs for the dashboard' })
  async getKpis() {
    const data = await this.analyticsService.getKpis();
    return { success: true, data };
  }

  @Get('latency')
  @ApiOperation({ summary: 'Get p50, p95, p99 latency' })
  async getLatencyPercentiles() {
    const data = await this.analyticsService.getLatencyPercentiles();
    return { success: true, data };
  }

  @Get('distribution/provider')
  @ApiOperation({ summary: 'Get requests distribution by provider' })
  async getProviderDistribution() {
    const data = await this.analyticsService.getProviderDistribution();
    return { success: true, data };
  }

  @Get('distribution/status')
  @ApiOperation({ summary: 'Get status code distribution' })
  async getStatusDistribution() {
    const data = await this.analyticsService.getStatusDistribution();
    return { success: true, data };
  }

  @Get('costs/timeline')
  @ApiOperation({ summary: 'Get cost aggregated over time' })
  async getCostTimeline() {
    const data = await this.costAnalyticsService.getCostOverTime();
    // Convert BigInts from raw query to strings/numbers
    const formatted = Array.isArray(data) ? data.map((d: any) => ({
      time_bucket: d.time_bucket,
      provider: d.provider,
      cost: Number(d.cost || 0),
    })) : [];
    
    return { success: true, data: formatted };
  }
}
