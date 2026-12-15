import { APP_VERSION } from '../config/env';

const WORKER_PATH = '/sw.js';

/** Installs the offline worker; a new app version replaces the old caches (15.14). */
export const registerOfflineWorker = (): void => {
  if (process.env.NODE_ENV !== 'production') return;
  if (!('serviceWorker' in navigator)) return;
  const url = `${WORKER_PATH}?v=${encodeURIComponent(APP_VERSION)}`;
  void navigator.serviceWorker.register(url, { scope: '/' }).catch(() => {
    // The panel works the same without it; only offline pages are missing.
  });
};

/** Drops the pages kept for offline use, so the next user never sees them. */
export const clearOfflinePages = (): void => {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator))
    return;
  navigator.serviceWorker.controller?.postMessage('clear-pages');
};
