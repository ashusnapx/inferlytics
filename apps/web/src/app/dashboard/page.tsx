'use client';

import { useAnalytics } from '@/hooks/use-analytics';
import { formatNumber, formatCurrency } from '@/lib/utils';
import { Activity, AlertCircle, Coins, Zap, ShieldCheck, Database, RefreshCw, BarChart4 } from 'lucide-react';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { CostChart } from '@/components/dashboard/cost-chart';
import { ProviderDistribution } from '@/components/dashboard/provider-distribution';
import { LatencyChart } from '@/components/dashboard/latency-chart';
import { ThroughputChart } from '@/components/dashboard/throughput-chart';
import { TokenUsageChart } from '@/components/dashboard/token-usage-chart';
import { ErrorRateChart } from '@/components/dashboard/error-rate-chart';
import { StatusBreakdown } from '@/components/dashboard/status-breakdown';
import { LiveActivityFeed } from '@/components/dashboard/live-activity-feed';
import { QueueMonitor } from '@/components/dashboard/queue-monitor';
import { CircuitBreakerStatus } from '@/components/dashboard/circuit-breaker-status';
import { TimeRangeSelector } from '@/components/dashboard/time-range-selector';

export default function DashboardPage() {
  const { kpis, latency, timeline, providerDistribution, statusDistribution, isLoading } = useAnalytics();

  if (isLoading) {
    return (
      <div className="p-8 flex justify-center items-center h-screen bg-[#06060a]">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="w-10 h-10 text-indigo-500 animate-spin" />
          <span className="text-sm font-semibold text-slate-400">Loading telemetry data...</span>
        </div>
      </div>
    );
  }

  const stats = [
    {
      title: 'Total Requests',
      value: formatNumber(kpis?.totalRequests || 0),
      icon: Activity,
      delta: '+12.5%',
      trend: 'up' as const,
    },
    {
      title: 'Error Rate',
      value: `${kpis?.errorRate || 0}%`,
      icon: AlertCircle,
      delta: '-2.1%',
      trend: 'down' as const,
    },
    {
      title: 'Total Tokens',
      value: formatNumber(kpis?.totalTokens || 0),
      icon: Zap,
      delta: '+18.2%',
      trend: 'up' as const,
    },
    {
      title: 'Total Cost',
      value: formatCurrency(kpis?.totalCost || 0),
      icon: Coins,
      delta: '+5.4%',
      trend: 'up' as const,
    },
  ];

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto pb-24 bg-[#06060a] min-h-screen text-slate-100">
      {/* Top Title Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            Observability Dashboard
          </h1>
          <p className="text-slate-400 text-sm mt-1">Real-time metrics, distributed routing logs, and BullMQ ingestion state.</p>
        </div>
        <TimeRangeSelector />
      </div>

      {/* KPI Cards */}
      <StatsCards stats={stats} />

      {/* Primary Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cost & Volume Stack */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-slate-200 flex items-center">
                <Coins className="w-4.5 h-4.5 mr-2 text-blue-400" /> Cost Over Time
              </h3>
              <span className="text-[10px] text-slate-400 font-semibold px-2 py-0.5 rounded bg-white/5 border border-white/10">7-Day Aggregation</span>
            </div>
            <CostChart data={timeline || []} />
          </div>

          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="font-semibold mb-4 text-slate-200 flex items-center">
              <BarChart4 className="w-4.5 h-4.5 mr-2 text-indigo-400" /> System Throughput (Requests/hr)
            </h3>
            <ThroughputChart data={timeline || []} />
          </div>
        </div>

        {/* SLA Percentiles & Gateways */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="font-semibold mb-6 text-slate-200 flex items-center border-b border-white/5 pb-3">
              <Activity className="w-4.5 h-4.5 mr-2 text-cyan-400" /> SLA & Latency Percentiles
            </h3>
            <LatencyChart data={latency} />
          </div>

          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="font-semibold mb-4 text-slate-200 flex items-center border-b border-white/5 pb-3">
              <ShieldCheck className="w-4.5 h-4.5 mr-2 text-emerald-400" /> Gateway Fallbacks & Breakers
            </h3>
            <CircuitBreakerStatus errorRate={kpis?.errorRate} />
          </div>
        </div>
      </div>

      {/* BullMQ Ingestion pipeline */}
      <div className="glass-panel p-6 rounded-2xl">
        <QueueMonitor />
      </div>

      {/* Token usage, Provider share, and State machine distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl flex flex-col">
          <h3 className="font-semibold mb-4 text-slate-200 flex items-center">
            <Zap className="w-4.5 h-4.5 mr-2 text-amber-400" /> Token Volumetrics
          </h3>
          <div className="flex-1">
            <TokenUsageChart data={timeline || []} />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex flex-col">
          <h3 className="font-semibold mb-4 text-slate-200 flex items-center">
            <Database className="w-4.5 h-4.5 mr-2 text-purple-400" /> Provider Workload Distribution
          </h3>
          <div className="flex-1 flex justify-center items-center min-h-[200px]">
            <ProviderDistribution data={providerDistribution || []} />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="font-semibold mb-4 text-slate-200 flex items-center">
            <Activity className="w-4.5 h-4.5 mr-2 text-pink-400" /> Lifecycle State Machine
          </h3>
          <StatusBreakdown data={statusDistribution || []} />
        </div>
      </div>

      {/* Real-time SSE Live feed & interactive replay debugger */}
      <div className="glass-panel p-6 rounded-2xl">
        <LiveActivityFeed />
      </div>
    </div>
  );
}
