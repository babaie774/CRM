'use client';

import { useOutbox, useOutboxSync } from '@/api';

/** Mounted once in the panel: sends saved changes when the connection is back (15.14). */
export const useOfflineSync = useOutboxSync;

/** The changes saved on this device and not yet sent, with their controls (15.14). */
export const useOfflinePage = useOutbox;
