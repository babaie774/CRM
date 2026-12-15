import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type UiLocale = 'fa' | 'en';
export type CalendarKind = 'jalali' | 'gregorian';

export interface OrganizationLocale {
  locale: UiLocale;
  timeZone: string;
  calendar: CalendarKind;
  currency: string;
}

/** The values in effect for the signed-in user, and where they come from. */
export interface MyLocale extends OrganizationLocale {
  organization: OrganizationLocale;
  userLocale: UiLocale | null;
  userTimeZone: string | null;
}

export interface LocaleOptions {
  locales: UiLocale[];
  calendars: CalendarKind[];
  currencies: string[];
  timeZones: string[];
}

/** Null goes back to the business value. */
export interface MyLocaleInput {
  locale: UiLocale | null;
  timeZone: string | null;
}

export const LOCALIZATION_AREA = 'localization';

export const useLocaleOptionsQuery = () =>
  useTenantQuery([LOCALIZATION_AREA, 'options'], () =>
    apiGet<LocaleOptions>('/localization/options')
  );

export const useMyLocaleQuery = () =>
  useTenantQuery([LOCALIZATION_AREA, 'me'], () =>
    apiGet<MyLocale>('/localization/me')
  );

export const useOrganizationLocaleQuery = (isEnabled = true) =>
  useTenantQuery(
    [LOCALIZATION_AREA, 'organization'],
    () => apiGet<OrganizationLocale>('/localization/organization'),
    { isEnabled }
  );

const useLocaleMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [LOCALIZATION_AREA]),
  });
};

export const useSaveOrganizationLocaleMutation = () =>
  useLocaleMutation((body: OrganizationLocale) =>
    apiSend<OrganizationLocale>('PUT', '/localization/organization', body)
  );

export const useSaveMyLocaleMutation = () =>
  useLocaleMutation((body: MyLocaleInput) =>
    apiSend<MyLocale>('PUT', '/localization/me', body)
  );
