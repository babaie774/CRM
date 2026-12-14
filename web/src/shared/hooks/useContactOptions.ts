'use client';

import { useState } from 'react';

import { useContactListQuery } from '@/api';
import type { SelectOption } from '@/shared/components/base/Field';

export function useContactOptions(initial: SelectOption | null = null) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<SelectOption | null>(initial);
  const query = useContactListQuery({ search: search || undefined, page: 1 });
  const options = (query.data?.items ?? []).map(contact => ({
    value: contact.id,
    label: contact.phones[0]
      ? `${contact.name} · ${contact.phones[0]}`
      : contact.name,
  }));
  return { options, selected, setSearch, setSelected };
}
