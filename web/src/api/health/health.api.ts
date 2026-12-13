import { useQuery } from '@tanstack/react-query';

import { apiGet } from '../http/request';

export interface ServiceHealth {
  status: string;
}

export const HEALTH_QUERY_KEY = ['health', 'ready'] as const;
const HEALTH_READY_PATH = '/health/ready';
const HEALTH_REFRESH_MS = 30_000;

export const useServiceHealthQuery = () =>
  useQuery({
    queryKey: HEALTH_QUERY_KEY,
    queryFn: () => apiGet<ServiceHealth>(HEALTH_READY_PATH),
    refetchInterval: HEALTH_REFRESH_MS,
    retry: false,
  });
