import type { PackageKey } from '@/api';

export interface NavigationItem {
  href: string;
  label: string;
  packageKey: PackageKey;
}

/** Menu of the panel. Add-on items appear only for tenants with that package. */
export const NAVIGATION: NavigationItem[] = [
  { href: '/', label: 'پیشخوان', packageKey: 'core' },
  { href: '/contacts', label: 'مخاطبان', packageKey: 'core' },
  { href: '/tasks', label: 'وظایف', packageKey: 'core' },
  { href: '/invoices', label: 'فاکتورها', packageKey: 'core' },
  { href: '/pipeline', label: 'قیف فروش', packageKey: 'marketing' },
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
