import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export interface Product {
  id: string;
  name: string;
  sku: string | null;
  category: string | null;
  unit: string | null;
  /** Rials. */
  unitPrice: number;
  /** The base price holds until this day (09.02). */
  priceValidUntil: string | null;
  taxRate: number;
  description: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface SaveProductInput {
  name: string;
  sku?: string;
  category?: string;
  unit?: string;
  unitPrice: number;
  priceValidUntil?: string | null;
  taxRate?: number;
  description?: string;
  isActive?: boolean;
}

const AREA = 'catalog';
const PAGE_LIMIT = 30;

export const useProductsQuery = (filter: {
  page: number;
  search?: string;
  isActive?: boolean;
}) =>
  useTenantQuery([AREA, 'list', filter], () =>
    apiPage<Product>('/products', { ...filter, limit: PAGE_LIMIT })
  );

/** Active products for pickers. */
export const useProductOptionsQuery = () =>
  useTenantQuery([AREA, 'options'], () =>
    apiGet<Product[]>('/products/options')
  );

export const useSaveProductMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: SaveProductInput & { id?: string }) => {
      const { id, ...body } = input;
      return id
        ? apiSend<Product>('PUT', `/products/${id}`, body)
        : apiSend<Product>('POST', '/products', body);
    },
    onSuccess: () => invalidateAreas(client, [AREA]),
  });
};

export const useRemoveProductMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiSend<null>('DELETE', `/products/${id}`),
    onSuccess: () => invalidateAreas(client, [AREA]),
  });
};
