import { localized } from '@/shared/i18n/localized';

export const AUTH_TEXT = localized({
  TITLE: 'ورود به پنل',
  TENANT: 'شناسه مرکز',
  TENANT_HINT: 'همان نامی که هنگام ثبت مرکز داده شد، مثل navid',
  PHONE: 'شماره موبایل',
  PASSWORD: 'رمز عبور',
  SUBMIT: 'ورود',
  RESUMING: 'در حال بازیابی نشست…',
  REQUIRED: 'این مورد را پر کنید',
} as const);

export const DEFAULT_AFTER_LOGIN = '/';
export const VENDOR_HOME = '/vendor';
