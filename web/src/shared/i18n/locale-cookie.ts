import {
  encodeLocaleCookie,
  getLocaleSettings,
  LOCALE_COOKIE,
  type LocaleSettings,
} from './locale-state';

const ONE_YEAR_SECONDS = 31_536_000;

/**
 * Keeps the cookie the server reads in step with the saved settings, and
 * reloads once when they changed, so the page renders in the new language
 * and direction.
 */
export function applyLocaleSettings(next: LocaleSettings): void {
  const value = encodeLocaleCookie(next);
  if (value === encodeLocaleCookie(getLocaleSettings())) return;
  document.cookie = `${LOCALE_COOKIE}=${encodeURIComponent(value)}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
  window.location.reload();
}
