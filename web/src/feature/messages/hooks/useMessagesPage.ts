'use client';

import {
  useDeleteTemplateMutation,
  useMessageLogQuery,
  useMessageTemplatesQuery,
  useSaveTemplateMutation,
  type SaveTemplateInput,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { useUrlState } from '@/shared/hooks/useUrlState';

export type MessagesTab = 'templates' | 'log';

export function useMessagesPage() {
  const url = useUrlState();
  const tab: MessagesTab =
    url.get('tab', 'templates') === 'log' ? 'log' : 'templates';
  const page = Number(url.get('page', '1')) || 1;
  const session = useSession();
  const templates = useMessageTemplatesQuery();
  const log = useMessageLogQuery({ page });
  const save = useSaveTemplateMutation();
  const remove = useDeleteTemplateMutation();

  return {
    tab,
    page,
    canEdit: session.isManager,
    templates: templates.data ?? [],
    isTemplatesLoading: templates.isPending,
    log: log.data,
    isLogLoading: log.isPending,
    hasError: templates.isError || log.isError,
    setTab: (value: MessagesTab) => url.set({ tab: value, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
    isSaving: save.isPending,
    saveError: save.error?.message,
    saveTemplate: (
      input: SaveTemplateInput & { id?: string },
      onDone: () => void
    ) =>
      save.mutate(
        {
          ...input,
          name: input.name.trim(),
          subject: input.subject?.trim() || undefined,
        },
        { onSuccess: onDone }
      ),
    isDeleting: remove.isPending,
    deleteTemplate: (id: string, onDone: () => void) =>
      remove.mutate(id, { onSuccess: onDone }),
  };
}
