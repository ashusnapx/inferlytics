'use client';

import { useQuery } from '@tanstack/react-query';
import { ApiClient } from '@/lib/api-client';
import { motion } from 'framer-motion';
import { Activity, ShieldAlert, Cpu, CheckCircle, RefreshCw } from 'lucide-react';

interface QueueStats {
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
  total: number;
}

export function QueueMonitor() {
  const { data: stats, isLoading, refetch } = useQuery<QueueStats>({
    queryKey: ['queues', 'stats'],
    queryFn: () => ApiClient.get<QueueStats>('/queues/stats'),
    refetchInterval: 5000, // Poll every 5s for real-time queue states
  });

  const waiting = stats?.waiting ?? 0;
  const active = stats?.active ?? 0;
  const completed = stats?.completed ?? 0;
  const failed = stats?.failed ?? 0; // Represents Dead Letter Queue (DLQ)
  const delayed = stats?.delayed ?? 0;

  const meters = [
    { label: 'Active Ingests', count: active, color: 'bg-emerald-400', border: 'border-emerald-500/20', bg: 'bg-emerald-500/5', desc: 'Jobs currently being processed by worker threads.', icon: Cpu },
    { label: 'Waiting Queue', count: waiting, color: 'bg-indigo-400', border: 'border-indigo-500/20', bg: 'bg-indigo-500/5', desc: 'Ingestion tasks waiting in BullMQ / Redis storage.', icon: Activity },
    { label: 'DLQ / Failed', count: failed, color: 'bg-rose-500 text-rose-400 font-bold', border: 'border-rose-500/20', bg: 'bg-rose-500/5', desc: 'Dead Letter Queue. Poison pill requests held for replay.', icon: ShieldAlert },
    { label: 'Completed', count: completed, color: 'bg-cyan-400', border: 'border-cyan-500/20', bg: 'bg-cyan-500/5', desc: 'Successfully written inference records in Postgres database.', icon: CheckCircle },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wider">BullMQ Ingestion Pipeline</h4>
        <button 
          onClick={() => refetch()}
          className="text-slate-400 hover:text-white p-1 rounded hover:bg-white/5 transition-all"
          title="Manual refresh"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {meters.map((meter, i) => (
          <div 
            key={i} 
            className={`p-4 rounded-xl border flex flex-col justify-between transition-all duration-300 hover:bg-white/5 ${meter.bg} ${meter.border}`}
          >
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-semibold text-slate-400 block">{meter.label}</span>
                <span className="font-mono text-2xl font-black text-white mt-1 block">{meter.count}</span>
              </div>
              <div className="p-1.5 rounded-lg bg-white/5 border border-white/10">
                <meter.icon className="w-4 h-4 text-slate-300" />
              </div>
            </div>
            <p className="text-[10px] text-slate-500 leading-normal mt-3">{meter.desc}</p>
          </div>
        ))}
      </div>

      {/* Pipeline Status Indicator */}
      <div className="p-3 bg-slate-950/60 border border-white/5 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </div>
          <span className="text-xs text-slate-300 font-medium">Ingestion Pipeline: Healthy</span>
        </div>
        <span className="text-[10px] text-slate-500 font-mono">Worker instances: 1 active</span>
      </div>
    </div>
  );
}
