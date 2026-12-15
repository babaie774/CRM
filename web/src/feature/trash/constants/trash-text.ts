import { localized } from '@/shared/i18n/localized';

export const TRASH_TEXT = localized({
  TITLE: 'سطل بازیافت',
  HINT: 'موارد حذف‌شده تا ۳۰ روز اینجا می‌مانند و بعد برای همیشه پاک می‌شوند. مخاطب با یادداشت‌ها، وظایف، نوبت‌ها و فایل‌هایش برمی‌گردد.',
  TYPES: 'نوع رکورد',
  ITEM: 'عنوان',
  DELETED_AT: 'زمان حذف',
  PURGE_AT: 'پاک شدن کامل',
  RESTORE: 'بازگرداندن',
  RESTORE_LABEL: (title: string) => `بازگرداندن ${title}`,
  RESTORED: (title: string) => `«${title}» بازگردانده شد`,
  EMPTY: 'در این بخش چیزی حذف نشده است',
  LOAD_ERROR: 'دریافت سطل بازیافت ممکن نشد',
} as const);

const TYPE_LABELS: Record<string, string> = localized({
  contact: 'مخاطبان',
  activity: 'یادداشت‌ها و فعالیت‌ها',
  task: 'وظایف',
  appointment: 'نوبت‌ها',
  attachment: 'فایل‌ها',
  ticket: 'تیکت‌ها',
  product: 'محصولات',
  deal: 'فرصت‌های فروش',
});

export const trashTypeLabel = (type: string): string =>
  TYPE_LABELS[type] ?? type;
