'use client';

import { useDeleteActivityMutation, useUpdateActivityMutation } from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';

import type { Activity } from './types';

/** Fix or remove one timeline entry; the author or a manager only. */
export function useActivityEntry(activity: Activity) {
  const session = useSession();
  const update = useUpdateActivityMutation();
  return {
    canEdit:
      session.isManager || session.profile?.userId === activity.ownerUserId,
    isSaving: update.isPending,
    error: update.error?.message,
    save: (input: { subject: string; body: string }, onDone: () => void) =>
      update.mutate(
        {
          id: activity.id,
          type: activity.type,
          subject: input.subject.trim() || undefined,
          body: input.body.trim() || undefined,
          outcome: activity.outcome ?? undefined,
          direction: activity.direction ?? undefined,
          durationMinutes: activity.durationMinutes ?? undefined,
          occurredAt: activity.occurredAt,
          contactId: activity.contactId ?? undefined,
          relatedType: activity.relatedType ?? undefined,
          relatedId: activity.relatedId ?? undefined,
          mentionedUserIds: activity.mentionedUserIds,
        },
        { onSuccess: onDone }
      ),
    remove: mutationState(useDeleteActivityMutation()),
  };
}
