import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

/** Special prices for a customer group, a tag or named customers (09.03). */
export interface PriceListItem {
  productId: string;
  unitPrice: number;
}

export interface PriceList {
  id: string;
  name: string;
  contactTag: string | null;
  contactIds: string[];
  validFrom: string | null;
  validTo: string | null;
  priority: number;
  items: PriceListItem[];
  isActive: boolean;
}

export type PriceListInput = Omit<PriceList, 'id'>;

/** The price a customer pays today for one product (09.02). */
export interface ProductPrice {
  productId: string;
  name: string;
  unitPrice: number;
  basePrice: number;
  taxRate: number;
  unit: string | null;
  priceListName: string | null;
  priceValidUntil: string | null;
  isPriceExpired: boolean;
}

/** Discount above this needs a manager's approval (09.04). */
export interface PricingSettings {
  maxDiscountPercent: number | null;
}

export const PRICING_AREA = 'pricing';

export const usePriceListsQuery = () =>
  useTenantQuery([PRICING_AREA, 'lists'], () =>
    apiGet<PriceList[]>('/pricing/lists')
  );

export const usePricingSettingsQuery = () =>
  useTenantQuery([PRICING_AREA, 'settings'], () =>
    apiGet<PricingSettings>('/pricing/settings')
  );

export const useProductPricesQuery = (
  productIds: string[],
  contactId: string | null
) =>
  useTenantQuery(
    [PRICING_AREA, 'prices', contactId ?? '', productIds.join(',')],
    () =>
      apiGet<ProductPrice[]>('/pricing/prices', {
        productIds: productIds.join(','),
        contactId: contactId ?? undefined,
      }),
    { isEnabled: productIds.length > 0 }
  );

const usePricingMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [PRICING_AREA]),
  });
};

export const useSavePriceListMutation = () =>
  usePricingMutation((input: { id: string | null; body: PriceListInput }) =>
    input.id
      ? apiSend<PriceList>('PUT', `/pricing/lists/${input.id}`, input.body)
      : apiSend<PriceList>('POST', '/pricing/lists', input.body)
  );

export const useDeletePriceListMutation = () =>
  usePricingMutation((id: string) =>
    apiSend<null>('DELETE', `/pricing/lists/${id}`)
  );

export const useSavePricingSettingsMutation = () =>
  usePricingMutation((body: PricingSettings) =>
    apiSend<PricingSettings>('PUT', '/pricing/settings', body)
  );

/** Looks up one price when a product is picked on a form. */
export const useQuotePriceMutation = () =>
  useMutation({
    mutationFn: (input: { productId: string; contactId: string | null }) =>
      apiGet<ProductPrice[]>('/pricing/prices', {
        productIds: input.productId,
        contactId: input.contactId ?? undefined,
      }).then(rows => rows[0] ?? null),
  });
