import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiSend } from '../http/request';

/** News for the signed-in customer: a new plan, a session soon, a reply (21.08). */
export type PortalNoticeKind = 'new_plan' | 'upcoming_session' | 'reply';

export interface PortalNotice {
  id: string;
  kind: PortalNoticeKind;
  title: string;
  body: string | null;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

const NOTICES_KEY = ['portal', 'notices'];

export const usePortalNoticesQuery = (isSignedIn: boolean) =>
  useQuery({
    queryKey: NOTICES_KEY,
    queryFn: () => apiGet<PortalNotice[]>('/portal/me/notices'),
    retry: false,
    enabled: isSignedIn,
  });

export const useReadPortalNoticesMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => apiSend<null>('POST', '/portal/me/notices/read-all'),
    onSuccess: () => client.invalidateQueries({ queryKey: NOTICES_KEY }),
  });
};
