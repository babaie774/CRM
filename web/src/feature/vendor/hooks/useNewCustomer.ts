'use client';

import { useRouter } from 'next/navigation';

import { useCreateCustomerMutation, useVendorPlansQuery } from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

import { VENDOR_PATHS } from '../constants/vendor-text';

import type { CreateCustomerInput } from './types';

export function useNewCustomer() {
  const router = useRouter();
  const plans = useVendorPlansQuery();
  const create = useCreateCustomerMutation();
  const state = mutationState(create);
  return {
    plans: (plans.data ?? []).filter(plan => plan.isActive),
    isLoading: plans.isPending,
    create: {
      ...state,
      run: (input: CreateCustomerInput) =>
        state.run(input, customer =>
          router.push(VENDOR_PATHS.customer(customer.tenantId))
        ),
    },
  };
}
