'use client';

import { motion } from 'framer-motion';
import { Zap, Clock, ShieldAlert } from 'lucide-react';

interface LatencyData {
  p50: number;
  p95: number;
  p99: number;
}

export function LatencyChart({ data }: { data?: LatencyData }) {
  const p50 = data?.p50 || 0;
  const p95 = data?.p95 || 0;
  const p99 = data?.p99 || 0;

  const maxVal = Math.max(p99 * 1.1, 1000); // Scale relative to p99

  const metrics = [
    {
      name: 'p50 (Median)',
      value: p50,
      color: 'from-cyan-500 to-blue-500',
      glow: 'shadow-cyan-500/20',
      icon: Zap,
      desc: '50% of requests are faster than this.',
      target: '< 400ms',
      status: p50 < 400 ? 'Healthy' : 'Warning',
      statusColor: p50 < 400 ? 'text-emerald-400' : 'text-amber-400',
    },
    {
      name: 'p95 (Tail)',
      value: p95,
      color: 'from-indigo-500 to-purple-500',
      glow: 'shadow-purple-500/20',
      icon: Clock,
      desc: '95% of requests are faster than this.',
      target: '< 1000ms',
      status: p95 < 1000 ? 'Healthy' : 'Warning',
      statusColor: p95 < 1000 ? 'text-emerald-400' : 'text-amber-400',
    },
    {
      name: 'p99 (Outliers)',
      value: p99,
      color: 'from-pink-500 to-rose-500',
      glow: 'shadow-rose-500/20',
      icon: ShieldAlert,
      desc: '99% of requests are faster than this.',
      target: '< 2000ms',
      status: p99 < 2000 ? 'Healthy' : 'Critical',
      statusColor: p99 < 2000 ? 'text-emerald-400' : 'text-rose-400',
    },
  ];

  return (
    <div className="space-y-6">
      {metrics.map((m, index) => {
        const pct = Math.min((m.value / maxVal) * 100, 100);

        return (
          <div key={index} className="space-y-2 group">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-lg bg-white/5 border border-white/10 group-hover:border-white/20 transition-all`}>
                  <m.icon className="w-4 h-4 text-slate-300" />
                </div>
                <div>
                  <span className="font-semibold text-slate-200">{m.name}</span>
                  <span className="text-xs text-slate-400 block">{m.desc}</span>
                </div>
              </div>
              <div className="text-right">
                <span className="font-mono text-lg font-bold text-white">{m.value.toFixed(0)} ms</span>
                <div className="flex items-center gap-1.5 justify-end mt-0.5">
                  <span className="text-[10px] text-slate-400">Target: {m.target}</span>
                  <span className="text-xs">•</span>
                  <span className={`text-[10px] font-medium ${m.statusColor}`}>{m.status}</span>
                </div>
              </div>
            </div>

            <div className="h-3 w-full bg-slate-950/60 border border-white/5 rounded-full overflow-hidden p-[2px]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 1, ease: 'easeOut', delay: index * 0.1 }}
                className={`h-full rounded-full bg-gradient-to-r ${m.color} shadow-lg ${m.glow}`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
