'use client';

import {
  useDocFieldsQuery,
  useDocTemplatesQuery,
  useRemoveDocTemplateMutation,
  useRenderedDocQuery,
  useSaveDocTemplateMutation,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';

import type { DocTemplateKind } from './types';

export function useDocTemplatesPage() {
  const list = useDocTemplatesQuery();
  const session = useSession();
  return {
    templates: list.data ?? [],
    isLoading: list.isPending,
    hasError: list.isError,
    canEdit: session.isManager,
    save: mutationState(useSaveDocTemplateMutation()),
    remove: mutationState(useRemoveDocTemplateMutation()),
  };
}

export function useDocFields(kind: DocTemplateKind) {
  const fields = useDocFieldsQuery(kind);
  return fields.data ?? [];
}

/** Templates a record of this kind can be printed with. */
export function usePrintMenu(kind: DocTemplateKind) {
  const list = useDocTemplatesQuery(kind);
  const session = useSession();
  return {
    templates: list.data ?? [],
    isLoading: list.isPending,
    canEdit: session.isManager,
  };
}

export function useDocPrint(templateId: string, recordId: string) {
  const doc = useRenderedDocQuery(templateId, recordId);
  return {
    doc: doc.data,
    isLoading: doc.isPending,
    hasError: doc.isError,
  };
}
