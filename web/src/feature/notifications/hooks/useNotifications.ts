'use client';

import { useState } from 'react';

import {
  useNotificationSettingsQuery,
  useNotificationsQuery,
  useReadAllNotificationsMutation,
  useReadNotificationMutation,
  useSaveNotificationSettingsMutation,
  useUnreadNotificationsQuery,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

export function useNotificationList() {
  const [page, setPage] = useState(1);
  const [isUnreadOnly, setIsUnreadOnly] = useState(false);
  const list = useNotificationsQuery(page, isUnreadOnly);
  return {
    items: list.data?.items ?? [],
    total: list.data?.total ?? 0,
    page,
    setPage,
    isUnreadOnly,
    setIsUnreadOnly: (value: boolean) => {
      setIsUnreadOnly(value);
      setPage(1);
    },
    isLoading: list.isPending,
    hasError: list.isError,
    read: mutationState(useReadNotificationMutation()),
    readAll: mutationState(useReadAllNotificationsMutation()),
  };
}

export function useUnreadCount() {
  return useUnreadNotificationsQuery().data?.unreadCount ?? 0;
}

/** Which kinds the user mutes (15.06). */
export function useNotificationSettings() {
  const settings = useNotificationSettingsQuery();
  return {
    settings: settings.data ?? null,
    isLoading: settings.isPending,
    hasError: settings.isError,
    save: mutationState(useSaveNotificationSettingsMutation()),
  };
}

export type NotificationSettingsState = ReturnType<
  typeof useNotificationSettings
>;
export type { NotificationCategory, NotificationSettings } from '@/api';
