import { localized } from '@/shared/i18n/localized';
import type { DeploymentMode, PackageKey } from '@/api';

export type NavigationAccess = 'all' | 'managers' | 'owner';

export interface NavigationItem {
  href: string;
  label: string;
  packageKey: PackageKey;
  access?: NavigationAccess;
  /** Shown only on this kind of installation (cloud or the customer's server). */
  deployment?: DeploymentMode;
}

/** Menu of the panel. Add-on items appear only for tenants with that package. */
export const NAVIGATION: NavigationItem[] = localized([
  { href: '/', label: 'پیشخوان', packageKey: 'core' },
  { href: '/start', label: 'شروع کار', packageKey: 'core' },
  { href: '/contacts', label: 'مخاطبان', packageKey: 'core' },
  { href: '/leads', label: 'لیدها', packageKey: 'core' },
  { href: '/tasks', label: 'وظایف', packageKey: 'core' },
  { href: '/notifications', label: 'اعلان‌ها', packageKey: 'core' },
  { href: '/knowledge', label: 'پایگاه دانش', packageKey: 'core' },
  { href: '/offline', label: 'ذخیره‌شده‌های آفلاین', packageKey: 'core' },
  { href: '/appointments', label: 'نوبت‌ها', packageKey: 'core' },
  { href: '/tickets', label: 'تیکت‌ها', packageKey: 'core' },
  { href: '/orders', label: 'سفارش‌ها', packageKey: 'core' },
  { href: '/invoices', label: 'فاکتورها', packageKey: 'core' },
  { href: '/payments', label: 'دریافت‌ها و پرداخت‌ها', packageKey: 'core' },
  { href: '/products', label: 'محصولات و خدمات', packageKey: 'core' },
  {
    href: '/contracts',
    label: 'قراردادهای دوره‌ای',
    packageKey: 'core',
    access: 'managers',
  },
  { href: '/cheques', label: 'چک‌ها', packageKey: 'core', access: 'managers' },
  {
    href: '/finance/tax',
    label: 'سامانه مودیان',
    packageKey: 'core',
    access: 'managers',
  },
  { href: '/records', label: 'رکوردهای سفارشی', packageKey: 'core' },
  { href: '/approvals', label: 'تأییدها', packageKey: 'core' },
  { href: '/bookings', label: 'رزرو منابع', packageKey: 'core' },
  { href: '/inbox', label: 'صندوق پیام', packageKey: 'core' },
  { href: '/services', label: 'اجرای خدمت', packageKey: 'core' },
  { href: '/group-sessions', label: 'جلسه‌های گروهی', packageKey: 'core' },
  { href: '/documents', label: 'درخواست مدارک', packageKey: 'core' },
  { href: '/messages', label: 'پیام‌ها', packageKey: 'core' },
  { href: '/calls', label: 'تماس‌ها', packageKey: 'core' },
  { href: '/pipeline', label: 'قیف فروش', packageKey: 'marketing' },
  { href: '/deals', label: 'فهرست معاملات', packageKey: 'marketing' },
  { href: '/campaigns', label: 'کمپین‌ها', packageKey: 'marketing' },
  {
    href: '/resellers',
    label: 'نمایندگان فروش',
    packageKey: 'marketing',
    access: 'managers',
  },
  {
    href: '/segments',
    label: 'گروه‌های هوشمند',
    packageKey: 'marketing',
    access: 'managers',
  },
  {
    href: '/campaign-messages',
    label: 'پیامک کمپین',
    packageKey: 'marketing',
    access: 'managers',
  },
  { href: '/discount-codes', label: 'کدهای تخفیف', packageKey: 'marketing' },
  { href: '/commissions', label: 'پورسانت‌ها', packageKey: 'marketing' },
  { href: '/loyalty', label: 'باشگاه مشتریان', packageKey: 'marketing' },
  { href: '/upsell', label: 'پیشنهاد مکمل', packageKey: 'marketing' },
  { href: '/call-bank', label: 'بانک تماس', packageKey: 'marketing' },
  { href: '/ai', label: 'ابزارهای هوشمند', packageKey: 'marketing' },
  {
    href: '/call-bank/lists',
    label: 'فهرست‌های تماس',
    packageKey: 'marketing',
    access: 'managers',
  },
  { href: '/education', label: 'داشبورد آموزش', packageKey: 'education' },
  {
    href: '/education/cases',
    label: 'پرونده‌های خدمت',
    packageKey: 'education',
  },
  {
    href: '/education/plans',
    label: 'برنامه‌های مطالعه',
    packageKey: 'education',
  },
  {
    href: '/education/reports',
    label: 'گزارش‌های روزانه',
    packageKey: 'education',
  },
  { href: '/clinic', label: 'پذیرش و صف', packageKey: 'clinic' },
  {
    href: '/clinic/bookings',
    label: 'نوبت‌های کلینیک',
    packageKey: 'clinic',
  },
  {
    href: '/clinic/front-desk',
    label: 'صندوق و ارجاع‌ها',
    packageKey: 'clinic',
  },
  { href: '/reports', label: 'گزارش‌ها', packageKey: 'core' },
  {
    href: '/reports/custom',
    label: 'گزارش‌ساز',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/reports/metrics',
    label: 'تعریف شاخص‌ها',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/reports/satisfaction',
    label: 'رضایت مشتریان',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/reports/sales',
    label: 'گزارش فروش',
    packageKey: 'marketing',
    access: 'managers',
  },
  {
    href: '/reports/attribution',
    label: 'اثر کانال‌های جذب',
    packageKey: 'marketing',
    access: 'managers',
  },
  {
    href: '/settings/setup',
    label: 'راه‌اندازی آماده',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/import',
    label: 'ورود اطلاعات از نرم‌افزار دیگر',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/fields',
    label: 'فیلدهای سفارشی',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/lost-reasons',
    label: 'دلایل از دست رفتن',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/pipelines',
    label: 'قیف‌ها و مراحل',
    packageKey: 'marketing',
    access: 'managers',
  },
  {
    href: '/settings/workflows',
    label: 'قانون‌های خودکار',
    packageKey: 'marketing',
    access: 'managers',
  },
  {
    href: '/settings/sequences',
    label: 'توالی‌های پیگیری',
    packageKey: 'marketing',
    access: 'managers',
  },
  {
    href: '/settings/ai',
    label: 'تنظیمات هوش مصنوعی',
    packageKey: 'marketing',
    access: 'managers',
  },
  {
    href: '/settings/sales-growth',
    label: 'تخفیف، پورسانت، باشگاه',
    packageKey: 'marketing',
    access: 'managers',
  },
  {
    href: '/settings/upsell-rules',
    label: 'قانون‌های پیشنهاد مکمل',
    packageKey: 'marketing',
    access: 'managers',
  },
  {
    href: '/settings/education',
    label: 'تنظیمات آموزش',
    packageKey: 'education',
    access: 'managers',
  },
  {
    href: '/settings/clinic',
    label: 'تنظیمات کلینیک',
    packageKey: 'clinic',
    access: 'managers',
  },
  {
    href: '/settings/clinic-booking-links',
    label: 'نوبت‌دهی آنلاین',
    packageKey: 'clinic',
    access: 'managers',
  },
  {
    href: '/settings/service-checklists',
    label: 'چک‌لیست‌های خدمت',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/document-templates',
    label: 'قالب‌های سند',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/inbox',
    label: 'کانال‌های پیام',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/call-center',
    label: 'مرکز تماس',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/lead-forms',
    label: 'فرم‌های وب',
    packageKey: 'marketing',
    access: 'managers',
  },
  {
    href: '/settings/lead-sources',
    label: 'منابع خودکار لید',
    packageKey: 'marketing',
    access: 'managers',
  },
  {
    href: '/settings/lead-routing',
    label: 'تقسیم و امتیاز لیدها',
    packageKey: 'marketing',
    access: 'managers',
  },
  {
    href: '/settings/portal',
    label: 'پورتال مشتری',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/finance',
    label: 'تنظیمات مالی',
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
    href: '/settings/users',
    label: 'کاربران و تیم‌ها',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/roles',
    label: 'نقش‌ها و دسترسی‌ها',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/security',
    label: 'امنیت و نگهداری اطلاعات',
    packageKey: 'core',
    access: 'all',
  },
  {
    href: '/settings/notifications',
    label: 'تنظیم اعلان‌ها',
    packageKey: 'core',
    access: 'all',
  },
  {
    href: '/settings/pricing',
    label: 'قیمت‌گذاری و تخفیف',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/tickets',
    label: 'دسته‌های تیکت',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/survey',
    label: 'نظرسنجی رضایت',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/language',
    label: 'زبان و زمان',
    packageKey: 'core',
    access: 'all',
  },
  {
    href: '/settings/branches',
    label: 'شعب و واحدها',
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
    href: '/settings/subscription',
    label: 'اشتراک و صورتحساب',
    packageKey: 'core',
    access: 'managers',
    deployment: 'cloud',
  },
  {
    href: '/settings/support-access',
    label: 'دسترسی پشتیبانی',
    packageKey: 'core',
    access: 'managers',
    deployment: 'cloud',
  },
  {
    href: '/settings/license',
    label: 'لایسنس و ماژول‌ها',
    packageKey: 'core',
    access: 'managers',
    deployment: 'onprem',
  },
  {
    href: '/settings/transfer',
    label: 'خروجی و ورود اطلاعات',
    packageKey: 'core',
    access: 'owner',
  },
  {
    href: '/settings/record-types',
    label: 'انواع رکورد',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/relations',
    label: 'انواع ارتباط',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/approval-flows',
    label: 'روندهای تأیید',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/portal-pages',
    label: 'صفحه‌های پورتال',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/packages',
    label: 'بسته‌های پیکربندی',
    packageKey: 'core',
    access: 'managers',
  },
  {
    href: '/settings/integrations',
    label: 'اتصال‌ها و وب‌هوک',
    packageKey: 'core',
    access: 'owner',
  },
  {
    href: '/settings/service-health',
    label: 'سلامت سرویس‌ها',
    packageKey: 'core',
    access: 'managers',
  },
]);

export type NavigationGroup =
  | 'work'
  | 'customers'
  | 'service'
  | 'finance'
  | 'marketing'
  | 'education'
  | 'clinic'
  | 'reports'
  | 'settings';

/** Menu sections in their order; the first prefix that matches wins. */
export const GROUP_ORDER: NavigationGroup[] = [
  'work',
  'customers',
  'service',
  'finance',
  'marketing',
  'education',
  'clinic',
  'reports',
  'settings',
];

const GROUP_PREFIXES: [string, NavigationGroup][] = [
  ['/settings', 'settings'],
  ['/reports', 'reports'],
  ['/education', 'education'],
  ['/clinic', 'clinic'],
  ['/contacts', 'customers'],
  ['/leads', 'customers'],
  ['/pipeline', 'customers'],
  ['/deals', 'customers'],
  ['/orders', 'customers'],
  ['/products', 'customers'],
  ['/resellers', 'customers'],
  ['/upsell', 'customers'],
  ['/tickets', 'service'],
  ['/services', 'service'],
  ['/group-sessions', 'service'],
  ['/documents', 'service'],
  ['/records', 'service'],
  ['/approvals', 'service'],
  ['/bookings', 'service'],
  ['/invoices', 'finance'],
  ['/payments', 'finance'],
  ['/contracts', 'finance'],
  ['/cheques', 'finance'],
  ['/finance', 'finance'],
  ['/campaigns', 'marketing'],
  ['/segments', 'marketing'],
  ['/campaign-messages', 'marketing'],
  ['/discount-codes', 'marketing'],
  ['/commissions', 'marketing'],
  ['/loyalty', 'marketing'],
  ['/call-bank', 'marketing'],
  ['/ai', 'marketing'],
];

export const groupOf = (href: string): NavigationGroup =>
  GROUP_PREFIXES.find(
    ([prefix]) => href === prefix || href.startsWith(`${prefix}/`)
  )?.[1] ?? 'work';

export const GROUP_LABELS: Record<NavigationGroup, string> = localized({
  work: 'کار روزانه',
  customers: 'مشتریان و فروش',
  service: 'خدمات و پشتیبانی',
  finance: 'مالی',
  marketing: 'بازاریابی و مرکز تماس',
  education: 'آموزش',
  clinic: 'کلینیک',
  reports: 'گزارش‌ها',
  settings: 'تنظیمات',
});

export const SHELL_TEXT = localized({
  PRODUCT_NAME: 'سی‌آر‌ام',
  MAIN_NAVIGATION_LABEL: 'منوی اصلی',
  LOGOUT_LABEL: 'خروج',
  SUPPORT_BANNER:
    'شما با دسترسی پشتیبانی وارد پنل این کسب‌وکار شده‌اید. همه کارها به نام شما در گزارش امنیتی ثبت می‌شود.',
  SUPPORT_EXIT: 'پایان پشتیبانی و خروج',
  /** Points to the reading end; turns down when the section opens. */
  GROUP_ARROW: '‹',
});
export const PACKAGE_LABELS: Record<PackageKey, string> = localized({
  core: 'استاندارد',
  marketing: 'بازاریابی',
  education: 'آموزش',
  clinic: 'کلینیک',
});

/** The only menu items of the economy clinic panel (28.13). */
export const ECONOMY_CLINIC_HREFS = new Set([
  '/',
  '/start',
  '/clinic',
  '/clinic/bookings',
  '/clinic/front-desk',
  '/contacts',
  '/invoices',
  '/settings/clinic',
  '/settings/users',
  '/settings/language',
  '/settings/subscription',
]);
