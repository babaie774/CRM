'use client';

import { useInsuranceLinkQuery, useSaveInsuranceLinkMutation } from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';

/** How the clinic reaches the insurers; managers change it (28.14). */
export function useInsuranceLink() {
  const session = useSession();
  const link = useInsuranceLinkQuery();
  const save = useSaveInsuranceLinkMutation();
  return {
    link: link.data,
    isLoading: link.isPending,
    hasError: link.isError,
    canEdit: session.isManager,
    save: mutationState(save),
  };
}
