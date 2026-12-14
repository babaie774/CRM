'use client';

import {
  useDeleteRecordMutation,
  useMoveRecordMutation,
  useMyLayoutQuery,
  useObjectRecordQuery,
  useObjectRecordsQuery,
  useObjectTypeQuery,
  useObjectTypesQuery,
  useSaveObjectRecordMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useUrlState } from '@/shared/hooks/useUrlState';
import { useSession } from '@/shared/hooks/auth/useSession';

export function useRecordTypes() {
  const types = useObjectTypesQuery();
  const session = useSession();
  return {
    types: (types.data ?? []).filter(type => !type.isArchived),
    isLoading: types.isPending,
    hasError: types.isError,
    isManager: session.isManager,
  };
}

export function useRecordList(typeKey: string) {
  const url = useUrlState();
  const state = url.get('state') || undefined;
  const search = url.get('q');
  const page = Number(url.get('page', '1')) || 1;
  const type = useObjectTypeQuery(typeKey);
  const list = useObjectRecordsQuery(typeKey, { state, search, page });
  const save = useSaveObjectRecordMutation(typeKey);
  return {
    type: type.data,
    state: state ?? '',
    search,
    page,
    result: list.data,
    isLoading: type.isPending || list.isPending,
    hasError: type.isError || list.isError,
    create: mutationState(save),
    setState: (value: string) =>
      url.set({ state: value || undefined, page: undefined }),
    setSearch: (value: string) =>
      url.set({ q: value || undefined, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
  };
}

export function useRecordDetail(typeKey: string, id: string) {
  const type = useObjectTypeQuery(typeKey);
  const layout = useMyLayoutQuery(typeKey);
  const record = useObjectRecordQuery(typeKey, id);
  const save = useSaveObjectRecordMutation(typeKey);
  const move = useMoveRecordMutation(typeKey);
  const remove = useDeleteRecordMutation(typeKey);
  return {
    type: type.data,
    layout: layout.data,
    record: record.data,
    isLoading: type.isPending || record.isPending || layout.isPending,
    hasError: type.isError || record.isError,
    save: mutationState(save),
    move: mutationState(move),
    remove: mutationState(remove),
  };
}
