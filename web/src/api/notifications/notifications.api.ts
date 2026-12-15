import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

/** In-app notices of the signed-in user and which kinds they mute (15.06). */
export interface AppNotification {
  id: string;
  title: string;
  body: string | null;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export type NotificationCategory =
  | 'tasks'
  | 'appointments'
  | 'tickets'
  | 'invoices'
  | 'cheques'
  | 'pipeline'
  | 'leads'
  | 'calls'
  | 'contacts'
  | 'documents'
  | 'orders'
  | 'services'
  | 'upsell'
  | 'clinic'
  | 'reports'
  | 'settings'
  | 'other';

export interface NotificationSettings {
  categories: NotificationCategory[];
  /** Always delivered; cannot be muted. */
  essentialCategories: NotificationCategory[];
  mutedCategories: NotificationCategory[];
}

export const NOTIFICATION_AREA = 'notifications';

/** Checked again every minute so the badge stays fresh. */
const UNREAD_REFRESH_MS = 60_000;

export const useNotificationsQuery = (page: number, isUnreadOnly: boolean) =>
  useTenantQuery([NOTIFICATION_AREA, 'list', page, isUnreadOnly], () =>
    apiPage<AppNotification>('/notifications', {
      page,
      limit: 20,
      isUnreadOnly: isUnreadOnly || undefined,
    })
  );

export const useUnreadNotificationsQuery = () =>
  useTenantQuery(
    [NOTIFICATION_AREA, 'unread'],
    () => apiGet<{ unreadCount: number }>('/notifications/unread-count'),
    { refetchInterval: UNREAD_REFRESH_MS }
  );

export const useNotificationSettingsQuery = () =>
  useTenantQuery([NOTIFICATION_AREA, 'settings'], () =>
    apiGet<NotificationSettings>('/notifications/settings')
  );

const useNotificationMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [NOTIFICATION_AREA]),
  });
};

export const useReadNotificationMutation = () =>
  useNotificationMutation((id: string) =>
    apiSend<null>('POST', `/notifications/${id}/read`)
  );

export const useReadAllNotificationsMutation = () =>
  useNotificationMutation(() =>
    apiSend<null>('POST', '/notifications/read-all')
  );

export const useSaveNotificationSettingsMutation = () =>
  useNotificationMutation((mutedCategories: NotificationCategory[]) =>
    apiSend<NotificationSettings>('PUT', '/notifications/settings', {
      mutedCategories,
    })
  );
