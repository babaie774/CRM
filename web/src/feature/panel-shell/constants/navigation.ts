import type { PackageKey } from '@/api';

export type NavigationAccess = 'all' | 'managers' | 'owner';

export interface NavigationItem {
  href: string;
  label: string;
  packageKey: PackageKey;
  access?: NavigationAccess;
}

/** Menu of the panel. Add-on items appear only for tenants with that package. */
export const NAVIGATION: NavigationItem[] = [
  { href: '/', label: 'پیشخوان', packageKey: 'core' },
  { href: '/contacts', label: 'مخاطبان', packageKey: 'core' },
  { href: '/tasks', label: 'وظایف', packageKey: 'core' },
  { href: '/appointments', label: 'نوبت‌ها', packageKey: 'core' },
  { href: '/tickets', label: 'تیکت‌ها', packageKey: 'core' },
  { href: '/orders', label: 'سفارش‌ها', packageKey: 'core' },
  { href: '/invoices', label: 'فاکتورها', packageKey: 'core' },
  { href: '/messages', label: 'پیام‌ها', packageKey: 'core' },
  { href: '/pipeline', label: 'قیف فروش', packageKey: 'marketing' },
  { href: '/reports', label: 'گزارش‌ها', packageKey: 'core' },
  {
    href: '/settings/fields',
    label: 'فیلدهای سفارشی',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/portal',
    label: 'پورتال مشتری',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/accounting',
    label: 'اتصال به حسابداری',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/automation',
    label: 'اجرای خودکارها',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/trash',
    label: 'سطل بازیافت',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/integrations',
    label: 'اتصال‌ها و وب‌هوک',
    packageKey: 'core',
    access: 'owner',
  },
];

export const PRODUCT_NAME = 'سی‌آر‌ام';
export const MAIN_NAVIGATION_LABEL = 'منوی اصلی';
export const LOGOUT_LABEL = 'خروج';
export const PACKAGE_LABELS: Record<PackageKey, string> = {
  core: 'استاندارد',
  marketing: 'بازاریابی',
  education: 'آموزش',
  clinic: 'کلینیک',
};
