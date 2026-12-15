'use client';

import { useState } from 'react';

import {
  useCloseUpsellOfferMutation,
  useCreateUpsellOfferMutation,
  useProductOptionsQuery,
  useSaveUpsellRuleMutation,
  useUpsellOffersQuery,
  useUpsellRulesQuery,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';

import type { UpsellOfferStatus } from './types';

export function useUpsellOffersPage() {
  const session = useSession();
  const [page, setPage] = useState(1);
  const [scope, setScope] = useState<'mine' | 'all'>('mine');
  const [status, setStatus] = useState<UpsellOfferStatus | ''>('open');
  const list = useUpsellOffersQuery({
    page,
    scope,
    status: status || undefined,
  });
  return {
    offers: list.data?.items ?? [],
    total: list.data?.total ?? 0,
    page,
    setPage,
    scope,
    setScope: (value: 'mine' | 'all') => {
      setScope(value);
      setPage(1);
    },
    status,
    setStatus: (value: UpsellOfferStatus | '') => {
      setStatus(value);
      setPage(1);
    },
    isManager: session.isManager,
    isLoading: list.isPending,
    hasError: list.isError,
    close: mutationState(useCloseUpsellOfferMutation()),
  };
}

export function useUpsellRulesPage() {
  const session = useSession();
  const rules = useUpsellRulesQuery();
  const products = useProductOptionsQuery();
  return {
    rules: rules.data ?? [],
    isLoading: rules.isPending,
    hasError: rules.isError,
    canEdit: session.isManager,
    productOptions: (products.data ?? []).map(product => ({
      value: product.id,
      label: product.name,
    })),
    save: mutationState(useSaveUpsellRuleMutation()),
  };
}

/** Offers of one customer, and a quick way to add one, on the contact page. */
export function useContactUpsell(contactId: string) {
  const session = useSession();
  const isOn = session.hasPackage('marketing');
  const offers = useUpsellOffersQuery({
    page: 1,
    scope: session.isManager ? 'all' : 'mine',
    status: 'open',
    contactId,
  });
  const products = useProductOptionsQuery();
  return {
    isOn,
    offers: offers.data?.items ?? [],
    isLoading: offers.isPending,
    productOptions: (products.data ?? []).map(product => ({
      value: product.id,
      label: product.name,
    })),
    create: mutationState(useCreateUpsellOfferMutation()),
  };
}
