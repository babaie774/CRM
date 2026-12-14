'use client';

import {
  useCreateLinkMutation,
  useDeleteLinkMutation,
  useRecordLinksQuery,
  useRelationTypesQuery,
  useSaveRelationMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useSession } from '@/shared/hooks/auth/useSession';

export function useRecordLinks(recordId: string, typeKey: string) {
  const links = useRecordLinksQuery(recordId);
  const relations = useRelationTypesQuery();
  const create = useCreateLinkMutation();
  const remove = useDeleteLinkMutation();
  return {
    links: links.data ?? [],
    isLoading: links.isPending,
    relations: (relations.data ?? []).filter(
      relation => relation.fromSide === typeKey || relation.toSide === typeKey
    ),
    create: mutationState(create),
    remove: mutationState(remove),
  };
}

export function useRelationSettings() {
  const relations = useRelationTypesQuery();
  const save = useSaveRelationMutation();
  const session = useSession();
  return {
    relations: relations.data ?? [],
    isLoading: relations.isPending,
    hasError: relations.isError,
    canEdit: session.isManager,
    save: mutationState(save),
  };
}
