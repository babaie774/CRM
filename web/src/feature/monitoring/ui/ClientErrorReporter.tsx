'use client';

import { useClientErrorReporter } from '../hooks/useClientErrorReporter';

/** Mounted once in the root layout; renders nothing (16.17). */
export function ClientErrorReporter() {
  useClientErrorReporter();
  return null;
}
