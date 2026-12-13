export interface NavigationItem {
  href: string;
  label: string;
}

/** Menu of the panel. Add-on items appear only for tenants with that package. */
export const CORE_NAVIGATION: NavigationItem[] = [
  { href: '/', label: 'پیشخوان' },
];

export const PRODUCT_NAME = 'سی‌آر‌ام';
export const MAIN_NAVIGATION_LABEL = 'منوی اصلی';
