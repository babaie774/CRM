'use client';

import {
  useInstallPackageMutation,
  useObjectTypesQuery,
  usePackagesQuery,
  usePortalPagesAdminQuery,
  useSavePortalPageMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useSession } from '@/shared/hooks/auth/useSession';

export function usePortalPagesSettings() {
  const pages = usePortalPagesAdminQuery();
  const types = useObjectTypesQuery();
  const save = useSavePortalPageMutation();
  const session = useSession();
  return {
    pages: pages.data ?? [],
    types: types.data ?? [],
    isLoading: pages.isPending,
    hasError: pages.isError,
    canEdit: session.isManager,
    save: mutationState(save),
  };
}

export function usePackagesPage() {
  const packages = usePackagesQuery();
  const install = useInstallPackageMutation();
  const session = useSession();
  return {
    packages: packages.data ?? [],
    isLoading: packages.isPending,
    hasError: packages.isError,
    canInstall: session.isOwner,
    install: mutationState(install),
  };
}
