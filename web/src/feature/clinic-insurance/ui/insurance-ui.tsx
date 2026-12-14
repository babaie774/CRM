import type { ReactNode } from 'react';

import type { SelectOption } from '@/shared/components/base/Field';

import { INSURER_LABELS } from '../constants/clinic-insurance-text';

export const INSURER_OPTIONS: SelectOption[] = Object.entries(
  INSURER_LABELS
).map(([value, label]) => ({ value, label }));

export function Hint({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted">{children}</p>;
}
