import { localized } from '@/shared/i18n/localized';

/** Names of the panel sections a role or an API key is granted (12.13, 16.04). */
export const SECTION_LABELS: Record<string, string> = localized({
  contacts: 'مخاطبان',
  leads: 'لیدها',
  deals: 'فرصت‌های فروش',
  invoices: 'فاکتورها و پرداخت‌ها',
  orders: 'سفارش‌ها',
  tasks: 'وظایف',
  tickets: 'تیکت‌ها',
  activities: 'فعالیت‌ها و یادداشت‌ها',
  appointments: 'نوبت‌ها',
  products: 'محصولات',
  calls: 'تماس‌ها',
  campaigns: 'کمپین‌ها',
  reports: 'گزارش‌ها',
});
