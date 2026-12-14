'use client';

import { useContactOptions } from '@/shared/hooks/useContactOptions';

/** A contact picker; label is shown when a saved id has no name yet. */
export function useContactPicker(id: string | null, label: string | null) {
  return useContactOptions(id ? { value: id, label: label ?? id } : null);
}
