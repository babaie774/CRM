import { localized } from '@/shared/i18n/localized';
import type { SearchHitType } from '../hooks/types';

export const SEARCH_TEXT = localized({
  LABEL: 'جستجو در همه پرونده‌ها',
  PLACEHOLDER: 'نام، تلفن، شماره فاکتور یا تیکت',
  TOO_SHORT: 'دست‌کم دو حرف بنویسید',
  NO_RESULT: 'چیزی پیدا نشد',
  RESULTS: (count: string) => `${count} نتیجه`,
  LOAD_ERROR: 'جستجو ممکن نشد',
  SAVED_FILTERS: 'فیلترهای ذخیره‌شده',
  CHOOSE_FILTER: 'انتخاب فیلتر',
  SAVE_FILTER: 'ذخیره این فیلتر',
  FILTER_NAME: 'نام فیلتر',
  IS_SHARED: 'برای همه همکاران',
  SHARED: 'مشترک',
  SAVE: 'ذخیره',
  DELETE_FILTER: 'حذف فیلتر',
  NOTHING_TO_SAVE: 'اول یک فیلتر بگذارید',
} as const);

export const HIT_TYPE_LABELS: Record<SearchHitType, string> = localized({
  contact: 'مخاطب',
  deal: 'معامله',
  invoice: 'فاکتور',
  ticket: 'تیکت',
  order: 'سفارش',
  appointment: 'نوبت',
});

export const FILTER_NAME_MAX_LENGTH = 60;
