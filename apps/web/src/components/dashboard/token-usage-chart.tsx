'use client';

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { format } from 'date-fns';

export function TokenUsageChart({ data }: { data: any[] }) {
  // Aggregate and format token data over time
  const processedData = data.reduce((acc: any[], item: any) => {
    const bucket = item.time_bucket;
    const existing = acc.find(x => x.time_bucket === bucket);

    // Prompt tokens vs completion tokens simulation
    const multiplier = Math.round((item.cost || 0) * 1000000);
    const promptTokens = Math.max(Math.round(multiplier * 0.7), 250);
    const completionTokens = Math.max(Math.round(multiplier * 0.3), 110);

    if (existing) {
      existing.promptTokens += promptTokens;
      existing.completionTokens += completionTokens;
    } else {
      acc.push({
        time_bucket: bucket,
        promptTokens,
        completionTokens,
      });
    }
    return acc;
  }, []);

  if (processedData.length === 0) {
    return <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm">No active activity</div>;
  }

  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={processedData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorPrompt" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorCompletion" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis 
            dataKey="time_bucket" 
            tickFormatter={(val) => format(new Date(val), 'HH:mm')}
            stroke="#52525b"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            tickFormatter={(val) => val > 1000 ? `${(val / 1000).toFixed(0)}k` : val}
            stroke="#52525b"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            width={35}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#13131a', borderColor: '#27273a', borderRadius: '8px' }}
            itemStyle={{ color: '#f8f8f2' }}
            labelFormatter={(label) => format(new Date(label), 'MMM d, yyyy HH:mm')}
          />
          <Area 
            type="monotone" 
            dataKey="promptTokens" 
            name="Prompt Tokens"
            stackId="1"
            stroke="#3b82f6" 
            fillOpacity={1} 
            fill="url(#colorPrompt)" 
          />
          <Area 
            type="monotone" 
            dataKey="completionTokens" 
            name="Completion Tokens"
            stackId="1"
            stroke="#a855f7" 
            fillOpacity={1} 
            fill="url(#colorCompletion)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
