import type { AttachmentVisibility } from '../hooks/types';

export const ATTACHMENTS_TEXT = {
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
} as const;

export const VISIBILITY_LABELS: Record<AttachmentVisibility, string> = {
  team: 'همه همکاران',
  managers: 'فقط مدیران',
  private: 'فقط خودم',
};
