import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface Stat {
  title: string;
  value: string;
  icon: LucideIcon;
  delta: string;
  trend: 'up' | 'down';
}

export function StatsCards({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <div key={i} className="glass-panel p-5 rounded-2xl flex flex-col group hover:-translate-y-1 transition-transform duration-300">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-muted-foreground">{stat.title}</span>
              <div className="p-2 rounded-lg bg-white/5 group-hover:bg-primary/20 transition-colors">
                <Icon size={16} className="text-primary group-hover:text-blue-400" />
              </div>
            </div>
            <div className="flex items-baseline space-x-3 mt-auto">
              <h2 className="text-3xl font-bold tracking-tight">{stat.value}</h2>
              <span
                className={cn(
                  'text-xs font-semibold px-2 py-0.5 rounded-full',
                  stat.trend === 'up' && stat.title !== 'Error Rate'
                    ? 'text-emerald-400 bg-emerald-400/10'
                    : stat.title === 'Error Rate' && stat.trend === 'down'
                    ? 'text-emerald-400 bg-emerald-400/10'
                    : 'text-red-400 bg-red-400/10'
                )}
              >
                {stat.delta}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
