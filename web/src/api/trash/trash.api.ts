import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { useTenantQuery } from '../shared/tenant-query';

export interface TrashType {
  type: string;
  count: number;
}

export interface TrashItem {
  type: string;
  id: string;
  title: string;
  subtitle: string | null;
  deletedAt: string;
  purgeAt: string;
}

export const TRASH_AREA = 'trash';
const PAGE_LIMIT = 20;

export const useTrashTypesQuery = () =>
  useTenantQuery([TRASH_AREA, 'types'], () =>
    apiGet<TrashType[]>('/trash/types')
  );

export const useTrashItemsQuery = (type: string, page: number) =>
  useTenantQuery([TRASH_AREA, 'items', type, page], () =>
    type
      ? apiPage<TrashItem>('/trash', { type, page, limit: PAGE_LIMIT })
      : Promise.resolve({ items: [], total: 0, page, limit: PAGE_LIMIT })
  );

/** A contact comes back with the records that were binned with it. */
export const useRestoreTrashItemMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (item: { type: string; id: string; title?: string }) =>
      apiSend<null>('POST', `/trash/${item.type}/${item.id}/restore`),
    onSuccess: () => client.invalidateQueries({ queryKey: ['tenant'] }),
  });
};
