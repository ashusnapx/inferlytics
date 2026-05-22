'use client';

import { motion } from 'framer-motion';

interface StatusItem {
  status: string;
  count: number;
}

export function StatusBreakdown({ data }: { data: StatusItem[] }) {
  const total = data.reduce((acc, curr) => acc + curr.count, 0) || 1;

  const statusMeta: Record<string, { label: string; color: string; bg: string; border: string }> = {
    COMPLETED: { label: 'Completed', color: 'text-emerald-400 bg-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
    FAILED: { label: 'Failed', color: 'text-rose-400 bg-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20' },
    STREAMING: { label: 'Streaming', color: 'text-cyan-400 bg-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
    PROCESSING: { label: 'Processing', color: 'text-amber-400 bg-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
    QUEUED: { label: 'Queued', color: 'text-blue-400 bg-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
    CANCELLED: { label: 'Cancelled', color: 'text-slate-400 bg-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/20' },
    TIMEOUT: { label: 'Timeout', color: 'text-orange-400 bg-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
  };

  return (
    <div className="space-y-4">
      {/* Segmented bar */}
      <div className="h-3 w-full bg-slate-900 rounded-full overflow-hidden flex border border-white/5">
        {data.map((item, index) => {
          const meta = statusMeta[item.status] || { label: item.status, color: 'bg-slate-400' };
          const widthPct = (item.count / total) * 100;
          if (widthPct === 0) return null;

          return (
            <motion.div
              key={item.status}
              initial={{ width: 0 }}
              animate={{ width: `${widthPct}%` }}
              transition={{ duration: 0.8, ease: 'easeOut', delay: index * 0.05 }}
              className={`h-full ${meta.color.split(' ')[1]} first:rounded-l-full last:rounded-r-full`}
              style={{ minWidth: widthPct > 0 ? '4px' : '0' }}
              title={`${meta.label}: ${item.count} (${widthPct.toFixed(1)}%)`}
            />
          );
        })}
      </div>

      {/* Detailed rows */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
        {Object.keys(statusMeta).map(statusKey => {
          const existingItem = data.find(d => d.status === statusKey);
          const count = existingItem?.count || 0;
          const pct = ((count / total) * 100).toFixed(1);
          const meta = statusMeta[statusKey];

          return (
            <div
              key={statusKey}
              className={`p-3 rounded-xl border flex items-center justify-between transition-all duration-300 hover:bg-white/5 ${meta.bg} ${meta.border}`}
            >
              <div className="flex items-center gap-2.5">
                <span className={`w-2 h-2 rounded-full ${meta.color.split(' ')[1]}`} />
                <span className="text-xs font-semibold text-slate-200">{meta.label}</span>
              </div>
              <div className="text-right">
                <span className="font-mono text-sm font-bold text-white block">{count}</span>
                <span className="text-[10px] text-slate-400">{pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
