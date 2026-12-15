'use client';

import { useState } from 'react';

import {
  contactExportUrl,
  useContactBulkMutation,
  useContactListQuery,
  useContactTagsQuery,
  type ContactBulkAction,
  type ContactRole,
  type LifecycleStage,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { useUrlState } from '@/shared/hooks/useUrlState';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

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
  const owner = url.get('owner');
  const tag = url.get('tag');
  const from = url.get('from');
  const to = url.get('to');
  const filter = {
    search: search || undefined,
    lifecycleStage: stage,
    role,
    ownerUserId: owner || undefined,
    tag: tag || undefined,
    createdFrom: from || undefined,
    createdTo: to || undefined,
  };
  const query = useContactListQuery({ ...filter, page });
  const tags = useContactTagsQuery();
  const users = useUserOptions();
  const session = useSession();
  const bulk = useContactBulkMutation();
  const [bulkAction, setBulkAction] = useState<ContactBulkAction>('add_tag');
  const [bulkValue, setBulkValue] = useState('');
  const [bulkDone, setBulkDone] = useState<number | null>(null);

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
    owner,
    tag,
    from,
    to,
    users,
    tags: tags.data ?? [],
    setFilter: (key: 'owner' | 'tag' | 'from' | 'to', value: string) =>
      url.set({ [key]: value, page: undefined }),
    exportUrl: session.isManager ? contactExportUrl(filter) : null,
    canChangeOwner: session.isManager,
    bulk: {
      action: bulkAction,
      value: bulkValue,
      setAction: (value: ContactBulkAction) => {
        setBulkAction(value);
        setBulkValue('');
      },
      setValue: setBulkValue,
      needsValue: bulkAction !== 'delete',
      isBusy: bulk.isPending,
      error: bulk.error?.message,
      doneCount: bulkDone,
      run: () =>
        bulk.mutate(
          {
            ids: selected,
            action: bulkAction,
            value: bulkAction === 'delete' ? undefined : bulkValue.trim(),
          },
          {
            onSuccess: result => {
              setBulkDone(result.affectedCount);
              setSelected([]);
              setBulkValue('');
            },
          }
        ),
    },
  };
}
