import { localized } from '@/shared/i18n/localized';
import type { AppointmentStatus } from '@/api';
import type { ChipTone } from '@/shared/components/base/Chip';

export const APPOINTMENTS_TEXT = localized({
  TITLE: 'نوبت‌ها',
  NEW: 'نوبت تازه',
  PREVIOUS_WEEK: 'هفته قبل',
  THIS_WEEK: 'این هفته',
  NEXT_WEEK: 'هفته بعد',
  WEEK_OF: (from: string, to: string) => `از ${from} تا ${to}`,
  ALL_PROVIDERS: 'همه همکاران',
  PROVIDER: 'مسئول',
  LOAD_ERROR: 'دریافت نوبت‌ها ممکن نشد',
  EMPTY_DAY: 'نوبتی ندارد',
  APPOINTMENT_TITLE: 'عنوان نوبت',
  CONTACT: 'مخاطب',
  CONTACT_EMPTY: 'مخاطبی پیدا نشد',
  DATE: 'تاریخ',
  START: 'ساعت شروع',
  END: 'ساعت پایان',
  REMINDER: 'یادآوری پیامکی',
  LOCATION: 'محل',
  NOTE: 'یادداشت',
  SAVE: 'ثبت نوبت',
  CONFIRM: 'تأیید',
  CANCEL: 'لغو',
  ATTENDED: 'حاضر شد',
  NO_SHOW: 'نیامد',
  REMINDER_SENT: 'پیامک یادآوری رفت',
  NO_CONTACT: 'بدون مخاطب',
  EDIT: 'ویرایش نوبت',
  DELETE: 'حذف نوبت',
  DELETE_CONFIRM: 'این نوبت به سطل بازیافت می‌رود.',
} as const);

export const STATUS_LABELS: Record<AppointmentStatus, string> = localized({
  booked: 'رزرو شده',
  confirmed: 'تأییدشده',
  attended: 'حاضر شد',
  no_show: 'نیامد',
  cancelled: 'لغو شده',
});

export const STATUS_TONES: Record<AppointmentStatus, ChipTone> = {
  booked: 'info',
  confirmed: 'good',
  attended: 'good',
  no_show: 'bad',
  cancelled: 'neutral',
};

export const REMINDER_OPTIONS = localized([
  { value: '', label: 'بدون یادآوری' },
  { value: '60', label: 'یک ساعت قبل' },
  { value: '180', label: 'سه ساعت قبل' },
  { value: '1440', label: 'یک روز قبل' },
]);
