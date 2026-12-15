'use client';

import { useState } from 'react';

import {
  useContactListQuery,
  type ContactRole,
  type LifecycleStage,
} from '@/api';
import { useUrlState } from '@/shared/hooks/useUrlState';

import { ROLE_LABELS, STAGE_LABELS } from '../constants/contacts-text';

const TYPED_MEMORY = 20;

const isStage = (value: string): value is LifecycleStage =>
  value in STAGE_LABELS;

const isRole = (value: string): value is ContactRole => value in ROLE_LABELS;

export function useContactList() {
  const url = useUrlState();
  const search = url.get('search');
  const stageParam = url.get('stage');
  const page = Number(url.get('page', '1')) || 1;
  const stage = isStage(stageParam) ? stageParam : undefined;
  const roleParam = url.get('role');
  const role = isRole(roleParam) ? roleParam : undefined;
  const query = useContactListQuery({
    search: search || undefined,
    lifecycleStage: stage,
    role,
    page,
  });

  const [selected, setSelected] = useState<string[]>([]);
  const [typed, setTyped] = useState<string[]>([search]);
  const [seen, setSeen] = useState(search);
  const [searchKey, setSearchKey] = useState(0);
  if (seen !== search) {
    setSeen(search);
    if (!typed.includes(search)) {
      setTyped([search]);
      setSearchKey(key => key + 1);
    }
  }
  const pageIds = (query.data?.items ?? []).map(contact => contact.id);
  const isAllSelected =
    pageIds.length > 0 && pageIds.every(id => selected.includes(id));

  return {
    selected,
    isAllSelected,
    toggle: (id: string) =>
      setSelected(current =>
        current.includes(id)
          ? current.filter(item => item !== id)
          : [...current, id]
      ),
    toggleAll: () =>
      setSelected(current =>
        isAllSelected
          ? current.filter(id => !pageIds.includes(id))
          : [...new Set([...current, ...pageIds])]
      ),
    clearSelection: () => setSelected([]),
    search,
    stage: stage ?? '',
    role: role ?? '',
    page,
    result: query.data,
    isLoading: query.isPending,
    hasError: query.isError,
    /** Changes when the search is set from outside the box (a saved filter). */
    searchKey,
    setSearch: (value: string) => {
      setTyped(current => [...current.slice(-TYPED_MEMORY), value]);
      url.set({ search: value, page: undefined });
    },
    setStage: (value: string) => url.set({ stage: value, page: undefined }),
    setRole: (value: string) => url.set({ role: value, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
  };
}
