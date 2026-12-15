import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiPage, apiSend } from '../http/request';
import { sendOrQueue } from '../offline/offline-sync';
import { useOutboxOwner } from '../offline/offline.api';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type ActivityType = 'note' | 'call' | 'meeting' | 'sms' | 'email';

export interface Activity {
  id: string;
  type: ActivityType;
  subject: string | null;
  body: string | null;
  outcome: string | null;
  occurredAt: string;
  direction: 'inbound' | 'outbound' | null;
  durationMinutes: number | null;
  ownerUserId: string;
  ownerName: string | null;
  mentionedUserIds: string[];
  contactId: string | null;
  relatedType: string | null;
  relatedId: string | null;
  createdAt: string;
}

export interface SaveActivityInput {
  type: ActivityType;
  contactId?: string;
  relatedType?: string;
  relatedId?: string;
  occurredAt?: string;
  direction?: 'inbound' | 'outbound';
  outcome?: string;
  durationMinutes?: number;
  subject?: string;
  body?: string;
  mentionedUserIds?: string[];
}

export const ACTIVITIES_AREA = 'activities';
const PAGE_LIMIT = 30;

export const useContactActivitiesQuery = (contactId: string) =>
  useTenantQuery([ACTIVITIES_AREA, 'contact', contactId], () =>
    apiPage<Activity>('/activities', { contactId, limit: PAGE_LIMIT })
  );

export const useLogActivityMutation = () => {
  const client = useQueryClient();
  const owner = useOutboxOwner();
  return useMutation({
    // Runs offline too: the change is kept in the outbox (15.14).
    networkMode: 'always',
    mutationFn: (input: SaveActivityInput) =>
      sendOrQueue<Activity>(owner, {
        kind: input.type === 'call' ? 'call' : 'note',
        label: input.subject ?? input.body ?? '',
        method: 'POST',
        path: '/activities',
        body: input,
      }),
    onSuccess: () => invalidateAreas(client, [ACTIVITIES_AREA, 'contacts']),
  });
};

/** The author or a manager can fix or remove an entry. */
export const useUpdateActivityMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: SaveActivityInput & { id: string }) => {
      const { id, ...body } = input;
      return apiSend<Activity>('PUT', `/activities/${id}`, body);
    },
    onSuccess: () => invalidateAreas(client, [ACTIVITIES_AREA]),
  });
};

export const useDeleteActivityMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiSend<null>('DELETE', `/activities/${id}`),
    onSuccess: () => invalidateAreas(client, [ACTIVITIES_AREA]),
  });
};
