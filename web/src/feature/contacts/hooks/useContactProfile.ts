'use client';

import { useRouter } from 'next/navigation';

import {
  useContactActivitiesQuery,
  useContactQuery,
  useDeleteContactMutation,
  useInvoiceListQuery,
  useLogActivityMutation,
  useTaskListQuery,
  type ActivityType,
} from '@/api';

import { useUserOptions } from '@/shared/hooks/useUserOptions';

const CONTACTS_PATH = '/contacts';

export function useContactProfile(id: string) {
  const router = useRouter();
  const contact = useContactQuery(id);
  const activities = useContactActivitiesQuery(id);
  const tasks = useTaskListQuery({ view: 'open', contactId: id, page: 1 });
  const invoices = useInvoiceListQuery({ contactId: id, page: 1 });
  const remove = useDeleteContactMutation();
  const logActivity = useLogActivityMutation();
  const users = useUserOptions();

  return {
    contact: contact.data,
    isLoading: contact.isPending,
    hasError: contact.isError,
    activities: activities.data?.items ?? [],
    users,
    tasks: tasks.data?.items ?? [],
    invoices: invoices.data?.items ?? [],
    isDeleting: remove.isPending,
    deleteError: remove.error?.message,
    deleteContact: () =>
      remove.mutate(id, { onSuccess: () => router.replace(CONTACTS_PATH) }),
    isLogging: logActivity.isPending,
    logError: logActivity.error?.message,
    logActivity: (
      input: {
        type: ActivityType;
        subject: string;
        body: string;
        mentionedUserIds: string[];
      },
      onDone: () => void
    ) =>
      logActivity.mutate(
        {
          type: input.type,
          contactId: id,
          subject: input.subject.trim() || undefined,
          body: input.body.trim() || undefined,
          mentionedUserIds: input.mentionedUserIds.length
            ? input.mentionedUserIds
            : undefined,
        },
        { onSuccess: onDone }
      ),
  };
}
