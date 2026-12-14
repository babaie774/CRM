'use client';

import { useUserOptionsQuery } from '@/api';
import type { SelectOption } from '@/shared/components/base/Field';

/** Active members of the tenant as select options. */
export function useUserOptions(): SelectOption[] {
  const query = useUserOptionsQuery();
  return (query.data ?? []).map(user => ({
    value: user.id,
    label: user.fullName,
  }));
}
