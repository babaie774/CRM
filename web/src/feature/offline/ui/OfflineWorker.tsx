'use client';

import { useOfflineWorker } from '../hooks/useOfflineWorker';

/** Mounted once in the root layout. */
export function OfflineWorker() {
  useOfflineWorker();
  return null;
}
