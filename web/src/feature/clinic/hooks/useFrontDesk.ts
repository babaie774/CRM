'use client';

import {
  useAcceptReferralMutation,
  useCancelReferralMutation,
  useCheckoutQuery,
  useCheckoutStepMutation,
  useNextBookingMutation,
  useReferralsQuery,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

import { useClinicStaff } from './useClinicStaff';

export function useFrontDesk() {
  const checkout = useCheckoutQuery();
  const referrals = useReferralsQuery('open');
  return {
    staff: useClinicStaff(),
    checkout: checkout.data ?? [],
    isCheckoutLoading: checkout.isPending,
    hasCheckoutError: checkout.isError,
    referrals: referrals.data ?? [],
    isReferralsLoading: referrals.isPending,
    step: mutationState(useCheckoutStepMutation()),
    nextBooking: mutationState(useNextBookingMutation()),
    accept: mutationState(useAcceptReferralMutation()),
    cancelReferral: mutationState(useCancelReferralMutation()),
  };
}
