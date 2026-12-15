import { localized } from '@/shared/i18n/localized';

export const SHORTCUTS_TEXT = localized({
  TITLE: 'میانبرهای صفحه‌کلید',
  HINT: 'وقتی داخل یک فیلد نیستید کار می‌کنند. در فرم نتیجه‌ی تماس، Alt با عدد یک نتیجه را انتخاب می‌کند و Ctrl+Enter ثبت می‌کند.',
  SEARCH: 'رفتن به جست‌وجو',
  HELP: 'نمایش همین راهنما',
  GO: (target: string) => `رفتن به ${target}`,
  THEN: 'سپس',
} as const);

/** "g" then a letter opens a page (letters are the English keyboard keys). */
export const GO_TARGETS = localized([
  { key: 'd', href: '/', label: 'پیشخوان' },
  { key: 'c', href: '/contacts', label: 'مخاطبان' },
  { key: 'l', href: '/leads', label: 'لیدها' },
  { key: 't', href: '/tasks', label: 'وظایف' },
  { key: 'i', href: '/invoices', label: 'فاکتورها' },
  { key: 'k', href: '/calls', label: 'تماس‌ها' },
  { key: 'b', href: '/call-bank', label: 'بانک تماس' },
  { key: 'n', href: '/notifications', label: 'اعلان‌ها' },
  { key: 'h', href: '/knowledge', label: 'پایگاه دانش' },
]);
