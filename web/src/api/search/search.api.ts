import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type SearchHitType =
  'contact' | 'deal' | 'invoice' | 'ticket' | 'order' | 'appointment';

export interface SearchHit {
  type: SearchHitType;
  id: string;
  title: string;
  subtitle: string | null;
  link: string;
}

export type SavedFilterScope =
  'contacts' | 'tasks' | 'tickets' | 'invoices' | 'deals' | 'appointments';

export interface SavedFilter {
  id: string;
  scope: SavedFilterScope;
  name: string;
  query: Record<string, string>;
  isShared: boolean;
  isMine: boolean;
}

export interface SaveFilterInput {
  scope: SavedFilterScope;
  name: string;
  query: Record<string, string>;
  isShared: boolean;
}

export const SEARCH_AREA = 'search';
export const SEARCH_MIN_LENGTH = 2;
const SEARCH_LIMIT = 5;

/** Below SEARCH_MIN_LENGTH nothing is sent and the list is empty. */
export const useGlobalSearchQuery = (term: string) =>
  useTenantQuery([SEARCH_AREA, 'global', term], () =>
    term.length < SEARCH_MIN_LENGTH
      ? Promise.resolve<SearchHit[]>([])
      : apiGet<SearchHit[]>('/search', { q: term, limit: SEARCH_LIMIT })
  );

export const useSavedFiltersQuery = (scope: SavedFilterScope) =>
  useTenantQuery([SEARCH_AREA, 'filters', scope], () =>
    apiGet<SavedFilter[]>('/saved-filters', { scope })
  );

export const useSaveFilterMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: SaveFilterInput) =>
      apiSend<SavedFilter>('POST', '/saved-filters', input),
    onSuccess: () => invalidateAreas(client, [SEARCH_AREA]),
  });
};

export const useDeleteFilterMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiSend<null>('DELETE', `/saved-filters/${id}`),
    onSuccess: () => invalidateAreas(client, [SEARCH_AREA]),
  });
};
