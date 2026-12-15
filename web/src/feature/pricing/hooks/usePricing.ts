'use client';

import { useState } from 'react';

import {
  useContactQuery,
  useDeletePriceListMutation,
  usePriceListsQuery,
  usePricingSettingsQuery,
  useProductPricesQuery,
  useProductsQuery,
  useSavePriceListMutation,
  useSavePricingSettingsMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

/** Special price lists (09.03) and the discount limit (09.04). */
export function usePricingPage() {
  const lists = usePriceListsQuery();
  const settings = usePricingSettingsQuery();
  return {
    lists: lists.data ?? [],
    settings: settings.data ?? null,
    isLoading: lists.isPending || settings.isPending,
    hasError: lists.isError || settings.isError,
    saveList: mutationState(useSavePriceListMutation()),
    deleteList: mutationState(useDeletePriceListMutation()),
    saveSettings: mutationState(useSavePricingSettingsMutation()),
  };
}

export type PricingPageState = ReturnType<typeof usePricingPage>;

/** Products to price, searched by name. */
export function useProductPicker() {
  const [search, setSearch] = useState('');
  const query = useProductsQuery({
    page: 1,
    search: search || undefined,
    isActive: true,
  });
  const products = query.data?.items ?? [];
  return {
    products,
    options: products.map(product => ({
      value: product.id,
      label: product.name,
    })),
    setSearch,
  };
}

export type { PriceList, PriceListInput, Product } from '@/api';

/** Names and base prices of the products already on a list. */
export function useListProducts(productIds: string[]) {
  const query = useProductPricesQuery(productIds, null);
  return new Map((query.data ?? []).map(row => [row.productId, row]));
}

export function useContactLabel(id: string) {
  return useContactQuery(id).data?.name ?? null;
}
