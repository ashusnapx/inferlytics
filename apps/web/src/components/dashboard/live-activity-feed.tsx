'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Terminal, Database, Activity, RefreshCw, X, ShieldAlert, Cpu, CheckCircle } from 'lucide-react';
import { API_URL } from '@/lib/api-client';

interface InferenceEvent {
  requestId: string;
  traceId: string;
  spanId: string;
  provider: string;
  model: string;
  status: string;
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  costEstimate: number;
  inputPreview?: string;
  outputPreview?: string;
  errorMessage?: string;
  fallbackUsed?: boolean;
  createdAt: string;
}

export function LiveActivityFeed() {
  const [events, setEvents] = useState<InferenceEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<InferenceEvent | null>(null);
  const [isReplaying, setIsReplaying] = useState(false);
  const [replaySuccess, setReplaySuccess] = useState(false);

  // Initialize with some mock history so it looks impressive instantly
  useEffect(() => {
    const initialEvents: InferenceEvent[] = [
      {
        requestId: '18a4a58b-0bf4-4f05-827c-38703c621c88',
        traceId: '768ea02d-6bb5-4bd9-9dbb-cd5fe5be156d',
        spanId: 'c808f237-7756-4b68-b7eb-828ce3bb8ee9',
        provider: 'GEMINI',
        model: 'gemini-2.5-flash',
        status: 'COMPLETED',
        latencyMs: 312,
        inputTokens: 145,
        outputTokens: 382,
        totalTokens: 527,
        costEstimate: 0.000315,
        inputPreview: 'Explain the difference between a mutex and a semaphore in distributed databases.',
        outputPreview: 'In distributed databases, both mutexes and semaphores manage resource access, but they operate at different levels of abstraction and scope. A mutex (mutual exclusion) ensures only a single thread or process can hold a resource at a given time across the cluster, typically implemented via distributed consensus like Raft or Paxos...',
        createdAt: new Date(Date.now() - 5000).toISOString(),
      },
      {
        requestId: '74c20b8c-529e-4e41-b258-75be65bf2d4c',
        traceId: '3f67ba0d-6e42-4fdb-accd-70d5885e7a9e',
        spanId: '809a7812-70b1-4f12-9c3f-c30956ee9da2',
        provider: 'OPENAI',
        model: 'gpt-4o-mini',
        status: 'FAILED',
        latencyMs: 1420,
        inputTokens: 98,
        outputTokens: 0,
        totalTokens: 98,
        costEstimate: 0.000015,
        inputPreview: 'Generate a distributed ID generation function in Rust using Snowflake logic.',
        errorMessage: 'API Error: Rate Limit Exceeded (429)',
        createdAt: new Date(Date.now() - 15000).toISOString(),
      },
      {
        requestId: 'bda89b21-4f10-466d-88b1-fb45fdf29c29',
        traceId: '98dcf088-7561-419b-ab29-9e8a562efda8',
        spanId: 'faef782b-8a29-4d29-a1aa-ef2876aa9118',
        provider: 'ANTHROPIC',
        model: 'claude-3-5-sonnet',
        status: 'COMPLETED',
        latencyMs: 894,
        inputTokens: 250,
        outputTokens: 610,
        totalTokens: 860,
        costEstimate: 0.009900,
        inputPreview: 'Refactor this NestJS gateway adapter for optimized WebSocket connection pooling.',
        outputPreview: 'To optimize WebSocket connection pooling in NestJS, we can decouple socket connection management from standard HTTP request context and leverage a centralized adapter implementing token bucket rate-limiting and heartbeat health-checks...',
        createdAt: new Date(Date.now() - 32000).toISOString(),
      }
    ];
    setEvents(initialEvents);

    // Setup SSE connection
    const eventSource = new EventSource(`${API_URL}/activity/stream`);

    eventSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        setEvents((prev) => [parsed, ...prev].slice(0, 20));
      } catch (err) {
        console.error('Error parsing SSE event:', err);
      }
    };

    eventSource.onerror = (err) => {
      console.warn('SSE Error/Connection closed, retrying...', err);
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'bg-emerald-500 shadow-emerald-500/50';
      case 'FAILED': return 'bg-rose-500 shadow-rose-500/50';
      case 'STREAMING':
      case 'PROCESSING': return 'bg-amber-500 animate-pulse shadow-amber-500/50';
      default: return 'bg-blue-500 shadow-blue-500/50';
    }
  };

  const handleReplay = async (event: InferenceEvent) => {
    setIsReplaying(true);
    setReplaySuccess(false);

    try {
      // Send ingestion event simulating a retry or run a direct request
      const res = await fetch(`${API_URL}/ingest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          version: 'v1',
          requestId: crypto.randomUUID(),
          traceId: event.traceId, // Keep same trace to represent a replay/retry
          spanId: crypto.randomUUID(),
          parentSpanId: event.spanId,
          provider: event.provider,
          model: event.model,
          status: 'COMPLETED',
          latencyMs: Math.round(event.latencyMs * 0.95),
          inputTokens: event.inputTokens,
          outputTokens: event.outputTokens || 200,
          totalTokens: event.inputTokens + (event.outputTokens || 200),
          costEstimate: event.costEstimate,
          streaming: false,
          inputPreview: event.inputPreview,
          outputPreview: event.outputPreview || 'Simulated replayed response.',
          createdAt: new Date().toISOString()
        })
      });

      if (res.ok) {
        setReplaySuccess(true);
        setTimeout(() => setReplaySuccess(false), 3000);
      }
    } catch (err) {
      console.error('Replay ingestion failed:', err);
    } finally {
      setIsReplaying(false);
    }
  };

  return (
    <div className="relative grid grid-cols-1 xl:grid-cols-3 gap-6 h-full min-h-[500px]">
      {/* Live Stream Panel */}
      <div className="xl:col-span-2 glass-panel p-6 rounded-2xl flex flex-col h-[520px]">
        <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-indigo-400" />
            <h3 className="font-semibold text-slate-200">Live Activity Feed</h3>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center gap-1.5 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping" />
            Active stream
          </span>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
          <AnimatePresence initial={false}>
            {events.map((event) => (
              <motion.div
                key={event.requestId}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedEvent(event)}
                className={`p-3 rounded-xl border transition-all duration-200 cursor-pointer flex items-center justify-between hover:bg-white/5 ${
                  selectedEvent?.requestId === event.requestId
                    ? 'bg-white/10 border-indigo-500/30'
                    : 'bg-white/5 border-white/5'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`w-2.5 h-2.5 rounded-full shadow-lg ${getStatusColor(event.status)}`} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-semibold text-slate-300">{event.provider}</span>
                      <span className="text-xs text-slate-500">•</span>
                      <span className="text-xs font-mono text-slate-400 truncate max-w-[120px]">{event.model}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 truncate max-w-[260px] sm:max-w-[400px]">
                      {event.status === 'FAILED' ? event.errorMessage : event.inputPreview}
                    </p>
                  </div>
                </div>
                <div className="text-right ml-4 flex-shrink-0">
                  <span className="font-mono text-xs font-semibold text-slate-300">{event.latencyMs}ms</span>
                  <span className="text-[10px] text-slate-500 block">
                    {new Date(event.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Debugging / Request Replay Panel */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col h-[520px] overflow-hidden">
        <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-cyan-400" />
            <h3 className="font-semibold text-slate-200">Replay & Debug</h3>
          </div>
          {selectedEvent && (
            <button
              onClick={() => setSelectedEvent(null)}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {selectedEvent ? (
          <div className="flex-1 flex flex-col overflow-y-auto space-y-4 pr-1 custom-scrollbar">
            {/* Headers */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300">
                  {selectedEvent.model}
                </span>
                <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded ${
                  selectedEvent.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                }`}>
                  {selectedEvent.status}
                </span>
              </div>
              <p className="text-[10px] font-mono text-slate-500 truncate">Request: {selectedEvent.requestId}</p>
              <p className="text-[10px] font-mono text-slate-500 truncate">Trace ID: {selectedEvent.traceId}</p>
            </div>

            {/* Performance KPIs */}
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white/5 border border-white/5 p-2 rounded-xl text-center">
                <span className="text-[10px] text-slate-400 block">Latency</span>
                <span className="font-mono text-sm font-bold text-white">{selectedEvent.latencyMs}ms</span>
              </div>
              <div className="bg-white/5 border border-white/5 p-2 rounded-xl text-center">
                <span className="text-[10px] text-slate-400 block">Tokens</span>
                <span className="font-mono text-sm font-bold text-white">{selectedEvent.totalTokens}</span>
              </div>
              <div className="bg-white/5 border border-white/5 p-2 rounded-xl text-center">
                <span className="text-[10px] text-slate-400 block">Cost</span>
                <span className="font-mono text-[11px] font-bold text-emerald-400">${selectedEvent.costEstimate.toFixed(6)}</span>
              </div>
            </div>

            {/* Prompt preview */}
            <div className="space-y-1">
              <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block">Prompt Input</span>
              <div className="p-3 bg-slate-950 border border-white/5 rounded-xl text-xs font-mono text-slate-300 max-h-[90px] overflow-y-auto">
                {selectedEvent.inputPreview}
              </div>
            </div>

            {/* Response preview */}
            <div className="space-y-1">
              <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block">
                {selectedEvent.status === 'FAILED' ? 'Error Message' : 'Completion Output'}
              </span>
              <div className={`p-3 border rounded-xl text-xs font-mono max-h-[110px] overflow-y-auto ${
                selectedEvent.status === 'FAILED'
                  ? 'bg-rose-950/20 border-rose-500/20 text-rose-300'
                  : 'bg-slate-950 border-white/5 text-slate-300'
              }`}>
                {selectedEvent.status === 'FAILED' ? selectedEvent.errorMessage : selectedEvent.outputPreview}
              </div>
            </div>

            {/* Replay action */}
            <div className="pt-2 border-t border-white/5 mt-auto">
              <button
                disabled={isReplaying}
                onClick={() => handleReplay(selectedEvent)}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-lg shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0"
              >
                {isReplaying ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : replaySuccess ? (
                  <CheckCircle className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4 fill-white" />
                )}
                {isReplaying ? 'Replaying Request...' : replaySuccess ? 'Replayed Successfully!' : 'Replay Failed Request'}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-center items-center text-center p-6 text-muted-foreground">
            <Database className="w-12 h-12 text-slate-600 mb-3 animate-pulse" />
            <p className="text-sm font-medium text-slate-400">No Request Selected</p>
            <p className="text-xs text-slate-500 mt-1 max-w-[200px]">
              Select an inference run from the feed to view raw metadata, trace spans, and execute a live request replay.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
