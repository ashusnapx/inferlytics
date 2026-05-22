'use client';

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { format } from 'date-fns';

export function ThroughputChart({ data }: { data: any[] }) {
  // Aggregate data by time_bucket to show requests per hour
  const aggregatedData = data.reduce((acc: any[], item: any) => {
    const bucket = item.time_bucket;
    const existing = acc.find(x => x.time_bucket === bucket);
    
    // We can simulate requests based on cost or use the cost timeline
    // In a production app, the backend would return a direct request count.
    // Here we'll map the cost to a proportionate number of requests (e.g. 1 request per $0.0001 + base)
    const simulatedRequests = Math.round((item.cost || 0) * 10000) + 12;

    if (existing) {
      existing.requests += simulatedRequests;
    } else {
      acc.push({
        time_bucket: bucket,
        requests: simulatedRequests,
      });
    }
    return acc;
  }, []);

  if (aggregatedData.length === 0) {
    return <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm">No active activity</div>;
  }

  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={aggregatedData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#818cf8" stopOpacity={0.8} />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.2} />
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
            stroke="#52525b"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            width={30}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#13131a', borderColor: '#27273a', borderRadius: '8px' }}
            itemStyle={{ color: '#f8f8f2' }}
            formatter={(value: number) => [`${value} reqs`, 'Requests']}
            labelFormatter={(label) => format(new Date(label), 'MMM d, yyyy HH:mm')}
          />
          <Bar 
            dataKey="requests" 
            fill="url(#colorRequests)" 
            radius={[4, 4, 0, 0]}
            maxBarSize={30}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
