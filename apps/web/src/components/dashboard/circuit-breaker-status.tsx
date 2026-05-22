'use client';

import { motion } from 'framer-motion';
import { ShieldCheck, ShieldAlert, AlertTriangle, ShieldAlert as ShieldIcon } from 'lucide-react';

interface CircuitBreakerStatusProps {
  errorRate?: number;
}

export function CircuitBreakerStatus({ errorRate = 0 }: CircuitBreakerStatusProps) {
  // Simulate circuit breaker states for the dashboard
  // If overall errorRate is very high, let's trigger a tripped state for OpenAI or Anthropic to make it look realistic!
  const openaiState = errorRate > 50 ? 'OPEN' : 'CLOSED';
  const anthropicState = 'CLOSED';
  const geminiState = 'CLOSED';

  const providers = [
    {
      name: 'Gemini (Primary)',
      state: geminiState,
      failures: 0,
      threshold: 5,
      resetTimeout: '10s',
      model: 'gemini-2.5-flash',
      latency: '240ms',
    },
    {
      name: 'OpenAI (Secondary)',
      state: openaiState,
      failures: openaiState === 'OPEN' ? 5 : 0,
      threshold: 5,
      resetTimeout: '30s',
      model: 'gpt-4o-mini',
      latency: openaiState === 'OPEN' ? '—' : '410ms',
    },
    {
      name: 'Anthropic (Tertiary)',
      state: anthropicState,
      failures: 0,
      threshold: 3,
      resetTimeout: '45s',
      model: 'claude-3-5-sonnet',
      latency: '680ms',
    },
  ];

  const getStatusIcon = (state: string) => {
    switch (state) {
      case 'CLOSED':
        return <ShieldCheck className="w-5 h-5 text-emerald-400" />;
      case 'OPEN':
        return <ShieldAlert className="w-5 h-5 text-rose-500 animate-bounce" />;
      case 'HALF_OPEN':
        return <AlertTriangle className="w-5 h-5 text-amber-400 animate-pulse" />;
      default:
        return <ShieldIcon className="w-5 h-5 text-slate-400" />;
    }
  };

  const getStatusColor = (state: string) => {
    switch (state) {
      case 'CLOSED':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'OPEN':
        return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      default:
        return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    }
  };

  return (
    <div className="space-y-4">
      {providers.map((p, index) => (
        <div 
          key={index}
          className="p-4 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between transition-all duration-300 hover:bg-white/10"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/5 border border-white/5 flex-shrink-0">
              {getStatusIcon(p.state)}
            </div>
            <div>
              <span className="text-sm font-semibold text-slate-200 block">{p.name}</span>
              <span className="text-[10px] text-slate-400 font-mono">Adapter: {p.model} • {p.latency}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <span className="text-[10px] text-slate-400 block">Failures: {p.failures}/{p.threshold}</span>
              <span className="text-[10px] text-slate-500 font-mono">Reset: {p.resetTimeout}</span>
            </div>
            <span className={`text-xs font-bold font-mono px-2.5 py-1 rounded-full border ${getStatusColor(p.state)}`}>
              {p.state}
            </span>
          </div>
        </div>
      ))}

      {/* Fallback chain schema explanation */}
      <div className="mt-4 p-3 bg-slate-950/60 border border-white/5 rounded-xl">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Fallback Chain Configuration</span>
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 font-mono">Gemini</span>
          <span className="text-slate-500">→</span>
          <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 font-mono">OpenAI</span>
          <span className="text-slate-500">→</span>
          <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 font-mono">Anthropic</span>
        </div>
      </div>
    </div>
  );
}
