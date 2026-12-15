'use client';

import { useState } from 'react';

import { useSavePlanMutation, useVendorPlansQuery } from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useSession } from '@/shared/hooks/auth/useSession';

import type { SubscriptionPlan } from './types';

export function usePlansPage() {
  const plans = useVendorPlansQuery();
  const save = useSavePlanMutation();
  const [editing, setEditing] = useState<SubscriptionPlan | 'new' | null>(null);
  return {
    plans: plans.data ?? [],
    isLoading: plans.isPending,
    hasError: plans.isError,
    isAdmin: useSession().profile?.role === 'ADMIN',
    editing,
    setEditing,
    save: mutationState(save),
  };
}
