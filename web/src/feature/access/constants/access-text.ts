import { localized } from '@/shared/i18n/localized';

export const ROLE_LABELS: Record<string, string> = localized({
  OWNER: 'مالک',
  MANAGER: 'مدیر',
  AGENT: 'کارشناس',
});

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

export const ACTION_LABELS: Record<string, string> = localized({
  view: 'دیدن',
  create: 'ساختن',
  edit: 'ویرایش',
  delete: 'حذف',
  export: 'خروجی',
});

export const SCOPE_LABELS: Record<string, string> = localized({
  own: 'فقط خودم',
  team: 'تیم من',
  branch: 'شعبه من',
  org: 'کل سازمان',
});

export const FIELD_LABELS: Record<string, string> = localized({
  phones: 'شماره‌ها',
  primaryPhone: 'شماره اصلی',
  emails: 'ایمیل‌ها',
  nationalId: 'کد ملی',
  address: 'نشانی',
  birthDate: 'تاریخ تولد',
  budget: 'بودجه',
  contactPhone: 'شماره تماس',
  amount: 'مبلغ',
  subtotal: 'جمع قبل از تخفیف',
  discountTotal: 'جمع تخفیف',
  taxTotal: 'جمع مالیات',
  paidTotal: 'پرداخت‌شده',
  total: 'جمع کل',
  unitPrice: 'قیمت واحد',
  customerNumber: 'شماره مشتری',
});

export const KIND_LABELS: Record<string, string> = localized({
  branch: 'شعبه',
  unit: 'واحد',
});

export const labelOf = (labels: Record<string, string>, key: string) =>
  labels[key] ?? key;

export const ROLES_TEXT = localized({
  TITLE: 'نقش‌ها و دسترسی‌ها',
  HINT: 'برای هر بخش تیک بزنید چه کاری مجاز است و کاربر داده چه کسانی را ببیند. مالک سازمان همیشه دسترسی کامل دارد.',
  LIST: 'نقش‌های تعریف‌شده',
  NEW: 'نقش جدید',
  EDIT: 'ویرایش',
  DELETE: 'حذف',
  DELETE_CONFIRM: (name: string) => `نقش «${name}» حذف شود؟`,
  USERS: (count: string) => `${count} کاربر`,
  EMPTY: 'هنوز نقشی تعریف نشده است. از یک الگوی آماده شروع کنید.',
  PRESETS: 'الگوهای آماده',
  PRESET_USE: (name: string) => `شروع از الگوی ${name}`,
  NAME: 'نام نقش',
  DESCRIPTION: 'توضیح',
  BASE: 'نقش پایه',
  BASE_HINT: 'صفحه‌هایی که بیرون از این جدول هستند از نقش پایه پیروی می‌کنند.',
  MATRIX: 'جدول دسترسی',
  SECTION: 'بخش',
  SCOPE: 'دامنه داده',
  SCOPE_OF: (section: string) => `دامنه داده ${section}`,
  ACTION_OF: (action: string, section: string) => `${action} در ${section}`,
  HIDDEN: 'فیلدهای مخفی',
  HIDDEN_HINT: 'این فیلدها در پاسخ‌ها نمی‌آیند و خروجی آن بخش هم بسته می‌شود.',
  HIDDEN_OF: (section: string) => `فیلدهای مخفی ${section}`,
  SAVE: 'ذخیره نقش',
  CANCEL: 'انصراف',
  SAVED: 'نقش ذخیره شد',
  LOAD_ERROR: 'دریافت نقش‌ها ممکن نشد',
} as const);

export const USERS_TEXT = localized({
  TITLE: 'کاربران و تیم‌ها',
  SEARCH: 'جستجوی نام یا شماره',
  NAME: 'نام',
  PHONE: 'موبایل',
  EMAIL: 'ایمیل',
  ROLE: 'نقش پایه',
  CUSTOM_ROLE: 'نقش دسترسی',
  CUSTOM_ROLE_OF: (name: string) => `نقش دسترسی ${name}`,
  ROLE_OF: (name: string) => `نقش پایه ${name}`,
  TEAM_OF: (name: string) => `تیم ${name}`,
  BUILT_IN: 'فقط نقش پایه',
  TEAM: 'تیم',
  NO_TEAM: 'بدون تیم',
  STATUS: 'وضعیت',
  ACTIVE: 'فعال',
  INACTIVE: 'غیرفعال',
  DEACTIVATE: (name: string) => `غیرفعال کردن ${name}`,
  ACTIVATE: (name: string) => `فعال کردن ${name}`,
  LAST_LOGIN: 'آخرین ورود',
  NEVER: 'هنوز وارد نشده',
  PASSWORD: 'رمز عبور',
  NEW_PASSWORD: 'رمز تازه',
  RESET: 'تغییر رمز',
  RESET_OF: (name: string) => `تغییر رمز ${name}`,
  RESET_DONE: 'رمز تازه ثبت شد',
  NEW_USER: 'کاربر جدید',
  CREATE: 'افزودن کاربر',
  CREATED: 'کاربر اضافه شد',
  EMPTY: 'کاربری پیدا نشد',
  LOAD_ERROR: 'دریافت کاربران ممکن نشد',
  TEAMS: 'تیم‌ها',
  TEAM_NAME: 'نام تیم',
  TEAM_LEADER: 'سرپرست',
  NO_LEADER: 'بدون سرپرست',
  ADD_TEAM: 'افزودن تیم',
  DELETE_TEAM: (name: string) => `حذف تیم ${name}`,
  NO_TEAMS: 'تیمی ساخته نشده است',
} as const);

export const BRANCHES_TEXT = localized({
  TITLE: 'شعب و واحدها',
  HINT: 'شعبه و واحدهای زیرمجموعه‌اش را بسازید و کاربران را عضو کنید. نقشی که دامنه «شعبه من» دارد داده همه اعضای شعبه و واحدهای زیر آن را می‌بیند.',
  TREE: 'ساختار سازمان',
  EMPTY: 'هنوز شعبه‌ای ساخته نشده است',
  NAME: 'نام',
  KIND: 'نوع',
  PARENT: 'زیرمجموعه‌ی',
  NO_PARENT: 'بالاترین سطح',
  ADD: 'افزودن',
  NEW: 'شعبه یا واحد جدید',
  EDIT: (name: string) => `ویرایش ${name}`,
  EDIT_SHORT: 'ویرایش',
  SAVE: 'ذخیره',
  CANCEL: 'انصراف',
  DELETE: (name: string) => `حذف ${name}`,
  DELETE_CONFIRM: (name: string) =>
    `«${name}» حذف شود؟ اعضایش از آن جدا می‌شوند. واحدی که زیرمجموعه دارد حذف نمی‌شود.`,
  MEMBERS: (name: string) => `اعضای ${name}`,
  MEMBERS_COUNT: (count: string) => `${count} عضو`,
  SAVE_MEMBERS: 'ذخیره اعضا',
  MEMBERS_SAVED: 'اعضا ذخیره شد',
  LOAD_ERROR: 'دریافت شعب ممکن نشد',
} as const);
