'use client';

import {
  useDeleteFilterMutation,
  useSaveFilterMutation,
  useSavedFiltersQuery,
  type SavedFilter,
  type SavedFilterScope,
} from '@/api';
import { useUrlState } from '@/shared/hooks/useUrlState';

/** keys are the URL parameters that make up this list's filter. */
export function useSavedFilters(scope: SavedFilterScope, keys: string[]) {
  const url = useUrlState();
  const filters = useSavedFiltersQuery(scope);
  const save = useSaveFilterMutation();
  const remove = useDeleteFilterMutation();

  const current = Object.fromEntries(
    keys.map(key => [key, url.get(key)]).filter(([, value]) => value)
  );

  const apply = (filter: SavedFilter) =>
    url.set({
      ...Object.fromEntries(keys.map(key => [key, undefined])),
      ...filter.query,
      page: undefined,
    });

  return {
    filters: filters.data ?? [],
    hasCurrent: Object.keys(current).length > 0,
    apply: (id: string) => {
      const filter = filters.data?.find(item => item.id === id);
      if (filter) apply(filter);
    },
    isSaving: save.isPending,
    saveError: save.error?.message,
    save: (input: { name: string; isShared: boolean }, onDone: () => void) =>
      save.mutate({ scope, query: current, ...input }, { onSuccess: onDone }),
    isDeleting: remove.isPending,
    remove: (id: string) => remove.mutate(id),
  };
}
