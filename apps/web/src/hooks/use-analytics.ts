import { useQuery } from '@tanstack/react-query';
import { ApiClient } from '@/lib/api-client';

export function useAnalytics() {
  const kpis = useQuery({
    queryKey: ['analytics', 'kpis'],
    queryFn: () => ApiClient.get<any>('/analytics/kpis'),
    refetchInterval: 60000,
  });

  const latency = useQuery({
    queryKey: ['analytics', 'latency'],
    queryFn: () => ApiClient.get<any>('/analytics/latency'),
  });

  const timeline = useQuery({
    queryKey: ['analytics', 'costs', 'timeline'],
    queryFn: () => ApiClient.get<any>('/analytics/costs/timeline'),
  });

  const providerDistribution = useQuery({
    queryKey: ['analytics', 'distribution', 'provider'],
    queryFn: () => ApiClient.get<any>('/analytics/distribution/provider'),
  });

  const statusDistribution = useQuery({
    queryKey: ['analytics', 'distribution', 'status'],
    queryFn: () => ApiClient.get<any>('/analytics/distribution/status'),
  });

  return {
    kpis: kpis.data,
    latency: latency.data,
    timeline: timeline.data,
    providerDistribution: providerDistribution.data,
    statusDistribution: statusDistribution.data,
    isLoading: kpis.isLoading || latency.isLoading || timeline.isLoading,
  };
}
