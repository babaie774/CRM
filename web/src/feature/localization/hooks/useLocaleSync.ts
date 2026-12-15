'use client';

import { useEffect } from 'react';

import { useMyLocaleQuery } from '@/api';
import { applyLocaleSettings } from '@/shared/i18n/locale-cookie';

/** After sign-in or a change elsewhere, brings the page to the saved settings. */
export function useLocaleSync() {
  const mine = useMyLocaleQuery();
  const data = mine.data;
  useEffect(() => {
    if (!data) return;
    applyLocaleSettings({
      locale: data.locale,
      timeZone: data.timeZone,
      calendar: data.calendar,
      currency: data.currency,
    });
  }, [data]);
}
