'use client';

import { useLiveCallsQuery } from '@/api';

export function useLiveCalls() {
  const live = useLiveCallsQuery();
  return live.data ?? [];
}
