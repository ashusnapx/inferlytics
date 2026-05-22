'use client';

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatCurrency } from '@/lib/utils';
import { format } from 'date-fns';

export function CostChart({ data }: { data: any[] }) {
  if (!data || data.length === 0) {
    return <div className="h-[300px] flex items-center justify-center text-muted-foreground">No data available</div>;
  }

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis 
            dataKey="time_bucket" 
            tickFormatter={(val) => format(new Date(val), 'HH:mm')}
            stroke="#52525b"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            tickFormatter={(val) => `$${val.toFixed(4)}`}
            stroke="#52525b"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            width={60}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#13131a', borderColor: '#27273a', borderRadius: '8px' }}
            itemStyle={{ color: '#f8f8f2' }}
            formatter={(value: number) => [formatCurrency(value), 'Cost']}
            labelFormatter={(label) => format(new Date(label), 'MMM d, yyyy HH:mm')}
          />
          <Area 
            type="monotone" 
            dataKey="cost" 
            stroke="#3b82f6" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorCost)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
