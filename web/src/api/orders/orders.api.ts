import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type OrderStatus = 'draft' | 'confirmed' | 'fulfilled' | 'cancelled';
export type OrderSource = 'manual' | 'deal';

export interface Order {
  id: string;
  number: number;
  status: OrderStatus;
  contactId: string;
  contactName: string | null;
  sourceType: OrderSource;
  sourceId: string | null;
  total: number;
  notes: string | null;
  ownerUserId: string;
  handoffUserId: string | null;
  handoffUserName: string | null;
  invoiceId: string | null;
  confirmedAt: string | null;
  fulfilledAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  productId: string | null;
  description: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderDetail extends Order {
  items: OrderItem[];
}

export interface OrderListFilter {
  status?: OrderStatus;
  contactId?: string;
  page: number;
}

export interface SaveOrderInput {
  contactId: string;
  handoffUserId?: string | null;
  notes?: string;
  items: {
    productId?: string;
    description?: string;
    quantity: number;
    unitPrice?: number;
  }[];
}

export const ORDERS_AREA = 'orders';
const PAGE_LIMIT = 20;

export const useOrderListQuery = (filter: OrderListFilter) =>
  useTenantQuery([ORDERS_AREA, 'list', filter], () =>
    apiPage<Order>('/orders', { ...filter, limit: PAGE_LIMIT })
  );

export const useOrderQuery = (id: string) =>
  useTenantQuery([ORDERS_AREA, 'one', id], () =>
    apiGet<OrderDetail>(`/orders/${id}`)
  );

export const useSaveOrderMutation = (id?: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: SaveOrderInput) =>
      id
        ? apiSend<OrderDetail>('PUT', `/orders/${id}`, input)
        : apiSend<OrderDetail>('POST', '/orders', input),
    onSuccess: () => invalidateAreas(client, [ORDERS_AREA]),
  });
};

export const useChangeOrderStatusMutation = (id: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { status: OrderStatus; reason?: string }) =>
      apiSend<OrderDetail>('POST', `/orders/${id}/status`, input),
    onSuccess: () => invalidateAreas(client, [ORDERS_AREA]),
  });
};

export const useInvoiceOrderMutation = (id: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => apiSend<OrderDetail>('POST', `/orders/${id}/invoice`),
    onSuccess: () => invalidateAreas(client, [ORDERS_AREA, 'invoices']),
  });
};
