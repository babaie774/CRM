'use client';

import { useEffect } from 'react';

import { registerOfflineWorker } from '@/api';

/** Installs the offline worker once per page load (15.14). */
export function useOfflineWorker() {
  useEffect(() => registerOfflineWorker(), []);
}
