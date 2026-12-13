import { useServiceHealthQuery } from '@/api';

const STATUS_UP = 'up';

export function useServiceStatus() {
  const { data, error, isPending } = useServiceHealthQuery();
  return {
    isPending,
    isUp: data?.status === STATUS_UP,
    errorMessage: error?.message ?? null,
  };
}
