'use client';

import { useLocaleSync } from '../hooks/useLocaleSync';

/** Renders nothing; keeps the page language in step with the saved settings. */
export function LocaleSync() {
  useLocaleSync();
  return null;
}
