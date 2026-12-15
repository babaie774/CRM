import { localized } from '@/shared/i18n/localized';

import type { OutboxKind, OutboxStatus } from '../hooks/types';

export const OFFLINE_PATH = '/offline';

export const OFFLINE_TEXT = localized({
  TITLE: 'کارهای ذخیره‌شده بدون اینترنت',
  HINT: 'وقتی اینترنت قطع است، تماس، یادداشت، وظیفه و پرداخت روی همین دستگاه ذخیره می‌شود و بعد از وصل شدن خودکار ارسال می‌شود.',
  OFFLINE: 'اینترنت قطع است. کارهای جدید روی این دستگاه ذخیره می‌شوند.',
  PENDING: (count: number) => `${count} کار منتظر ارسال است.`,
  CONFLICTS: (count: number) => `${count} کار ارسال نشد و باید بررسی شود.`,
  SYNCING: 'در حال ارسال…',
  SYNC_NOW: 'ارسال الان',
  VIEW: 'مشاهده',
  RETRY: 'ارسال دوباره',
  DISCARD: 'حذف',
  EMPTY: 'همه‌ی کارها ارسال شده‌اند.',
  SAVED_AT: 'ذخیره',
  ONLINE: 'وصل',
  OFFLINE_SHORT: 'قطع',
  CONNECTION: 'اتصال',
} as const);

export const kindLabels = (): Record<OutboxKind, string> =>
  localized({
    call: 'تماس',
    note: 'یادداشت',
    task: 'وظیفه',
    payment: 'پرداخت',
  });

export const statusLabels = (): Record<OutboxStatus, string> =>
  localized({
    pending: 'منتظر ارسال',
    conflict: 'ارسال نشد',
  });
