import { localized, localizedFunction } from '@/shared/i18n/localized';
import type { ChipTone } from '@/shared/components/base/Chip';

import type {
  ApprovalStatus,
  ObjectFieldType,
  PortalBlockType,
  RelationCardinality,
  ResourceKind,
  RoleType,
} from '../hooks/types';

export const EXT_TEXT = localized({
  LOAD_ERROR: 'اطلاعات بارگیری نشد. صفحه را دوباره باز کنید.',
  SAVE: 'ذخیره',
  SAVED: 'ذخیره شد.',
  CANCEL: 'انصراف',
  ADD: 'افزودن',
  EDIT: 'ویرایش',
  DELETE: 'حذف',
  REMOVE: 'برداشتن',
  ALL: 'همه',
  SEARCH: 'جستجو',
  YES: 'بله',
  NO: 'خیر',
  KEY: 'کلید انگلیسی',
  KEY_HINT: 'فقط حروف کوچک انگلیسی، عدد و خط زیر. بعداً عوض نمی‌شود.',
  NAME: 'نام',
  TITLE: 'عنوان',
  STATE: 'وضعیت',
  CONTACT: 'مخاطب',
  CREATED: 'تاریخ ثبت',
  UPDATED: 'آخرین تغییر',
  FROM_PORTAL: 'از پورتال',
  PACKAGE_ITEM: 'از بسته',
  READ_ONLY: 'فقط مدیران می‌توانند این بخش را تغییر دهند.',
  OWNER_ONLY: 'فقط مالک کسب‌وکار می‌تواند این کار را انجام دهد.',
  // records (24.01, 24.03)
  RECORDS_TITLE: 'رکوردهای سفارشی',
  RECORDS_HINT:
    'هر نوع رکورد فیلدها و وضعیت‌های خودش را دارد. نوع تازه را مدیر در تنظیمات می‌سازد.',
  NO_TYPES: 'هنوز نوع رکوردی ساخته نشده است.',
  MANAGE_TYPES: 'مدیریت انواع رکورد',
  NEW_RECORD: 'رکورد تازه',
  NO_RECORDS: 'رکوردی با این شرایط پیدا نشد.',
  RECORD_SAVED: 'رکورد ذخیره شد.',
  MOVE_TO: (label: string) => `انتقال به «${label}»`,
  NO_MOVES: 'از این وضعیت به وضعیت دیگری نمی‌شود رفت.',
  DELETE_RECORD: 'حذف رکورد',
  DELETE_RECORD_MESSAGE: 'این رکورد به سطل بازیافت می‌رود.',
  BACK_TO_LIST: 'بازگشت به فهرست',
  DETAILS: 'جزئیات',
  OTHER_FIELDS: 'فیلدهای دیگر',
  CHOOSE: 'انتخاب کنید',
  CONTACT_SEARCH: 'جستجوی مخاطب',
  // links (24.02)
  LINKS: 'ارتباط‌ها',
  NO_LINKS: 'این رکورد هنوز به رکورد دیگری وصل نیست.',
  RELATION: 'نوع ارتباط',
  TARGET_ID: 'شناسه رکورد مقصد',
  TARGET_HINT:
    'شناسه را از نشانی صفحه رکورد مقصد بردارید. برای مخاطب، شناسه مخاطب را وارد کنید.',
  ADD_LINK: 'وصل کردن',
  // type settings
  TYPES_TITLE: 'انواع رکورد',
  TYPES_HINT:
    'نوع رکورد مثل «قرارداد اجاره» یا «دستگاه» است: فیلدها، وضعیت‌ها و نقش‌هایی که می‌بینند و ویرایش می‌کنند.',
  NEW_TYPE: 'نوع تازه',
  FIELDS: 'فیلدها',
  FIELD_LABEL: 'برچسب',
  FIELD_TYPE: 'نوع فیلد',
  OPTIONS: 'گزینه‌ها (با ویرگول جدا کنید)',
  REQUIRED: 'اجباری',
  PORTAL_VISIBLE: 'در پورتال دیده شود',
  ADD_FIELD: 'افزودن فیلد',
  STATES: 'وضعیت‌ها',
  STATE_NEXT: 'وضعیت‌های بعدی (کلیدها، با ویرگول)',
  ADD_STATE: 'افزودن وضعیت',
  INITIAL_STATE: 'وضعیت شروع',
  VIEW_ROLES: 'چه کسانی می‌بینند',
  EDIT_ROLES: 'چه کسانی ویرایش می‌کنند',
  ARCHIVED: 'بایگانی شده',
  ARCHIVE: 'بایگانی شود',
  VERSION: (version: number) => `نسخه ${version}`,
  LAYOUTS: 'چیدمان صفحه برای هر نقش',
  LAYOUTS_HINT:
    'هر بخش یک عنوان و فهرست کلید فیلدها دارد. «خلاصه» یعنی فقط همین فیلدها دیده شوند.',
  SECTION_TITLE: 'عنوان بخش',
  SECTION_FIELDS: 'کلید فیلدها (با ویرگول)',
  ADD_SECTION: 'افزودن بخش',
  SUMMARY_ONLY: 'فقط فیلدهای همین بخش‌ها دیده شوند',
  SAVED_LAYOUT: 'ذخیره شده',
  DEFAULT_LAYOUT: 'پیش‌فرض',
  // versions (24.05)
  VERSIONS: 'نسخه‌های قبلی',
  NO_VERSIONS: 'هنوز نسخه‌ای ثبت نشده است.',
  RESTORE: 'برگرداندن',
  RESTORE_TITLE: 'برگرداندن نسخه',
  RESTORE_MESSAGE:
    'تنظیمات به این نسخه برمی‌گردد و یک نسخه تازه ثبت می‌شود. اگر داده‌ای با نسخه قدیمی نخواند، کار انجام نمی‌شود.',
  // relations
  RELATIONS_TITLE: 'انواع ارتباط',
  RELATIONS_HINT:
    'ارتباط دو طرف دارد: کلید یک نوع رکورد یا «contact» برای مخاطب. برچسب برعکس در صفحه طرف دیگر دیده می‌شود.',
  NEW_RELATION: 'ارتباط تازه',
  LABEL: 'برچسب',
  INVERSE_LABEL: 'برچسب برعکس',
  FROM_SIDE: 'طرف اول',
  TO_SIDE: 'طرف دوم',
  CARDINALITY: 'تعداد',
  CONTACT_SIDE: 'مخاطب',
  NO_RELATIONS: 'هنوز ارتباطی تعریف نشده است.',
  // approvals (24.07)
  APPROVALS_TITLE: 'تأییدها',
  APPROVALS_HINT:
    'درخواست‌هایی که باید یک یا چند نفر به ترتیب تأیید کنند، مثل تخفیف بالا یا خرید.',
  NEW_APPROVAL: 'درخواست تأیید تازه',
  FLOW: 'روند تأیید',
  AMOUNT_TOMANS: 'مبلغ (تومان)',
  NOTE: 'توضیح',
  SEND_REQUEST: 'ارسال درخواست',
  NO_APPROVALS: 'درخواستی در این فهرست نیست.',
  STEP: 'مرحله',
  STEP_OF: (current: string, total: string) => `مرحله ${current} از ${total}`,
  APPROVE: 'تأیید',
  REJECT: 'رد',
  DECISION_NOTE: 'توضیح تصمیم',
  CANCEL_REQUEST: 'لغو درخواست',
  MY_TURN: 'نوبت شما',
  DECISIONS: 'تصمیم‌ها',
  FLOWS_TITLE: 'روندهای تأیید',
  FLOWS_HINT:
    'هر مرحله به یک نقش داده می‌شود. درخواست‌هایی که مبلغشان کمتر از سقف است خودکار تأیید می‌شوند.',
  NEW_FLOW: 'روند تازه',
  STEPS: 'مرحله‌ها',
  STEP_LABEL: 'نام مرحله',
  STEP_ROLE: 'نقش تأییدکننده',
  ADD_STEP: 'افزودن مرحله',
  AUTO_APPROVE: 'تأیید خودکار زیر این مبلغ (تومان)',
  ACTIVE: 'فعال',
  INACTIVE: 'غیرفعال',
  NO_FLOWS: 'هنوز روند تأییدی ساخته نشده است.',
  // bookings (24.10)
  BOOKINGS_TITLE: 'رزرو منابع مشترک',
  BOOKINGS_HINT:
    'اتاق، دستگاه یا فردی که چند نفر از آن استفاده می‌کنند. یک منبع در یک زمان فقط یک رزرو دارد.',
  DAY: 'روز',
  DAY_BOOKINGS: 'رزروهای این روز',
  RESOURCES: 'منابع',
  NEW_RESOURCE: 'منبع تازه',
  KIND: 'نوع',
  NO_RESOURCES: 'هنوز منبعی تعریف نشده است.',
  NEW_BOOKING: 'رزرو تازه',
  STARTS: 'شروع',
  ENDS: 'پایان',
  BOOK: 'رزرو',
  NO_BOOKINGS: 'برای این روز رزروی نیست.',
  CANCEL_BOOKING: 'لغو رزرو',
  CANCELLED: 'لغو شده',
  // portal pages (24.11)
  PORTAL_PAGES_TITLE: 'صفحه‌های پورتال',
  PORTAL_PAGES_HINT:
    'صفحه‌هایی که مشتری در پورتال می‌بیند، ساخته‌شده از بلوک‌ها: متن، فهرست رکوردهای خودش، فرم درخواست و فایل‌ها.',
  NEW_PAGE: 'صفحه تازه',
  BLOCKS: 'بلوک‌ها',
  BLOCK_TYPE: 'نوع بلوک',
  BLOCK_TEXT: 'متن',
  BLOCK_RECORD_TYPE: 'نوع رکورد',
  ADD_BLOCK: 'افزودن بلوک',
  SORT_ORDER: 'ترتیب',
  PUBLISHED: 'منتشر شده',
  DRAFT: 'پیش‌نویس',
  PUBLISH: 'منتشر شود',
  NO_PAGES: 'هنوز صفحه‌ای ساخته نشده است.',
  // packages (24.04, 24.09)
  PACKAGES_TITLE: 'بسته‌های پیکربندی',
  PACKAGES_HINT:
    'هر بسته انواع رکورد، روندها و صفحه‌های آماده یک افزونه را نصب می‌کند. نسخه هسته باید با بسته بخواند.',
  CORE_VERSION: (version: string) => `نسخه هسته: ${version}`,
  PACKAGE_VERSION: 'نسخه بسته',
  NEEDS_CORE: 'هسته لازم',
  INSTALLED: (version: string) => `نسخه ${version} نصب است`,
  NOT_INSTALLED: 'نصب نشده',
  INSTALL: 'نصب',
  UPDATE: 'به‌روزرسانی',
  CONTENTS: 'محتوا',
  BLOCKERS: 'چرا نصب نمی‌شود',
  CONFIG_HUB_TITLE: 'پیکربندی پیشرفته',
} as const);

export const EXT_PATHS = {
  records: '/records',
  recordList: (key: string) => `/records/${key}`,
  record: (key: string, id: string) => `/records/${key}/${id}`,
  types: '/settings/record-types',
  type: (key: string) => `/settings/record-types/${key}`,
  newType: '/settings/record-types/new',
  relations: '/settings/relations',
  approvals: '/approvals',
  flows: '/settings/approval-flows',
  bookings: '/bookings',
  portalPages: '/settings/portal-pages',
  packages: '/settings/packages',
} as const;

export const FIELD_TYPE_LABELS: Record<ObjectFieldType, string> = localized({
  text: 'متن',
  number: 'عدد',
  date: 'تاریخ',
  select: 'انتخابی',
  boolean: 'بله/خیر',
  contact: 'مخاطب',
});

export const ROLE_LABELS: Partial<Record<RoleType, string>> = localized({
  OWNER: 'مالک',
  MANAGER: 'مدیر',
  AGENT: 'کارشناس',
});

export const TENANT_ROLES: RoleType[] = ['OWNER', 'MANAGER', 'AGENT'];

export const CARDINALITY_LABELS: Record<RelationCardinality, string> =
  localized({
    one_to_one: 'یک به یک',
    one_to_many: 'یک به چند',
    many_to_many: 'چند به چند',
  });

export const APPROVAL_STATUS_LABELS: Record<ApprovalStatus, string> = localized(
  {
    pending: 'در انتظار',
    approved: 'تأیید شده',
    rejected: 'رد شده',
    cancelled: 'لغو شده',
  }
);

export const APPROVAL_STATUS_TONES: Record<ApprovalStatus, ChipTone> = {
  pending: 'warn',
  approved: 'good',
  rejected: 'bad',
  cancelled: 'neutral',
};

export const SCOPE_LABELS = localized({
  waiting: 'منتظر تصمیم من',
  mine: 'درخواست‌های من',
  all: 'همه',
} as const);

export const RESOURCE_KIND_LABELS: Record<ResourceKind, string> = localized({
  person: 'فرد',
  room: 'اتاق',
  equipment: 'دستگاه',
});

export const BLOCK_TYPE_LABELS: Record<PortalBlockType, string> = localized({
  text: 'متن',
  records: 'فهرست رکوردها',
  request_form: 'فرم درخواست',
  files: 'فایل‌ها',
});

export const CONTENT_LABELS: Record<string, string> = localized({
  objects: 'انواع رکورد',
  flows: 'روندهای تأیید',
  pages: 'صفحه‌های پورتال',
});

export const CONTACT_SIDE = 'contact';
/** Joins names in a sentence: «، » in Persian, «, » in English. */
export const listSeparator = localizedFunction(() => '، ');
