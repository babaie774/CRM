'use client';

import { useEffect, useState, type ReactNode } from 'react';

import { loadDictionary } from './load-dictionary';
import {
  DEFAULT_LOCALE_SETTINGS,
  encodeLocaleCookie,
  setDictionary,
  setLocaleSettings,
  type LocaleSettings,
} from './locale-state';

const isBrowser = typeof window !== 'undefined';

/**
 * Puts the visitor's language, calendar, time zone and currency in place
 * before the panel renders (23.10/23.11). The server always renders with the
 * default settings (Persian, Tehran, Jalali, toman); any other settings render
 * only on the client, after the English texts are loaded when needed, so the
 * server and client renders never differ.
 */
export function LocaleProvider({
  settings,
  children,
}: {
  settings: LocaleSettings;
  children: ReactNode;
}) {
  const isDefault =
    encodeLocaleCookie(settings) ===
    encodeLocaleCookie(DEFAULT_LOCALE_SETTINGS);
  const [ready, setReady] = useState(isDefault);
  if (isBrowser) setLocaleSettings(settings);

  useEffect(() => {
    if (isDefault) return;
    let active = true;
    void loadDictionary(settings.locale).then(dictionary => {
      setDictionary(dictionary);
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, [isDefault, settings.locale]);

  return ready ? children : null;
}
