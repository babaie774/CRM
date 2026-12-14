'use client';

import {
  useConfigVersionsQuery,
  useLayoutsQuery,
  useObjectTypeQuery,
  useObjectTypesQuery,
  useRestoreVersionMutation,
  useSaveLayoutMutation,
  useSaveObjectTypeMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useSession } from '@/shared/hooks/auth/useSession';

import type { ConfigKind } from './types';

export function useTypeList() {
  const types = useObjectTypesQuery();
  const session = useSession();
  return {
    types: types.data ?? [],
    isLoading: types.isPending,
    hasError: types.isError,
    canEdit: session.isManager,
  };
}

export function useTypeEditor(typeKey: string | null) {
  const type = useObjectTypeQuery(typeKey ?? '');
  const save = useSaveObjectTypeMutation();
  const session = useSession();
  return {
    type: typeKey ? type.data : undefined,
    isLoading: Boolean(typeKey) && type.isPending,
    hasError: Boolean(typeKey) && type.isError,
    canEdit: session.isManager,
    save: mutationState(save),
  };
}

export function useLayoutEditor(typeKey: string) {
  const layouts = useLayoutsQuery(typeKey);
  const save = useSaveLayoutMutation(typeKey);
  return {
    layouts: layouts.data ?? [],
    isLoading: layouts.isPending,
    save: mutationState(save),
  };
}

export function useVersions(kind: ConfigKind, refId: string) {
  const versions = useConfigVersionsQuery(kind, refId);
  const restore = useRestoreVersionMutation();
  const session = useSession();
  return {
    versions: versions.data ?? [],
    isLoading: versions.isPending,
    canRestore: session.isOwner,
    restore: mutationState(restore),
  };
}
