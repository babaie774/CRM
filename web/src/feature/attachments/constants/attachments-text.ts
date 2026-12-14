import { localized } from '@/shared/i18n/localized';
import type { AttachmentVisibility } from '../hooks/types';

export const ATTACHMENTS_TEXT = localized({
  TITLE: 'فایل‌ها و پیوست‌ها',
  EMPTY: 'فایلی پیوست نشده است',
  LOAD_ERROR: 'دریافت فایل‌ها ممکن نشد',
  FILE: 'انتخاب فایل',
  FILE_HINT: 'حداکثر ۱۰ مگابایت؛ PDF، تصویر، Word، Excel، متن یا صدا',
  TOO_BIG: 'حجم فایل بیشتر از ۱۰ مگابایت است',
  VISIBILITY: 'چه کسی ببیند',
  UPLOAD: 'بارگذاری',
  DOWNLOAD: (name: string) => `دریافت ${name}`,
  DELETE: (name: string) => `حذف ${name}`,
  DELETE_TITLE: 'حذف فایل',
  DELETE_MESSAGE: (name: string) => `«${name}» حذف می‌شود.`,
  DELETE_CONFIRM: 'حذف',
  BY: 'بارگذاری:',
  KILOBYTES: 'کیلوبایت',
  IN_PORTAL: 'در پورتال مشتری',
  PUBLISH: (name: string) => `نمایش ${name} در پورتال مشتری`,
  UNPUBLISH: (name: string) => `برداشتن ${name} از پورتال مشتری`,
  PUBLISH_SHORT: 'نمایش در پورتال',
  UNPUBLISH_SHORT: 'برداشتن از پورتال',
} as const);

export const VISIBILITY_LABELS: Record<AttachmentVisibility, string> =
  localized({
    team: 'همه همکاران',
    managers: 'فقط مدیران',
    private: 'فقط خودم',
  });
