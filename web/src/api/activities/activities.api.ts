import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type ActivityType = 'note' | 'call' | 'meeting' | 'sms' | 'email';

export interface Activity {
  id: string;
  type: ActivityType;
  subject: string | null;
  body: string | null;
  outcome: string | null;
  occurredAt: string;
  ownerName: string | null;
  mentionedUserIds: string[];
}

export interface SaveActivityInput {
  type: ActivityType;
  contactId: string;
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
  return useMutation({
    mutationFn: (input: SaveActivityInput) =>
      apiSend<Activity>('POST', '/activities', input),
    onSuccess: () => invalidateAreas(client, [ACTIVITIES_AREA, 'contacts']),
  });
};
