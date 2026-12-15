import { localized } from '@/shared/i18n/localized';
import type { CustomFieldEntity, CustomFieldType } from '../hooks/types';

export const CUSTOM_FIELDS_TEXT = localized({
  PANEL_TITLE: 'اطلاعات تکمیلی',
  EDIT: 'ویرایش اطلاعات تکمیلی',
  SAVE: 'ذخیره',
  EMPTY_VALUE: '—',
  NO_FIELDS: 'فیلد سفارشی برای این نوع پرونده تعریف نشده است',
  LOAD_ERROR: 'دریافت اطلاعات تکمیلی ممکن نشد',
  GENERAL_SECTION: 'عمومی',
  YES: 'بله',
  NO: 'خیر',
  COMPUTED_HINT: 'خودکار حساب می‌شود',
  ARCHIVED: 'بایگانی‌شده',
  SETTINGS_TITLE: 'فیلدهای سفارشی',
  RECORD_TYPE: 'نوع پرونده',
  NEW_FIELD: 'فیلد تازه',
  EDIT_FIELD: 'ویرایش فیلد',
  LABEL: 'عنوان فیلد',
  KEY: 'کلید (انگلیسی)',
  KEY_HINT: 'حروف کوچک انگلیسی، عدد و _ ؛ بعداً عوض نمی‌شود',
  TYPE: 'نوع داده',
  OPTIONS: 'گزینه‌ها',
  OPTIONS_HINT: 'هر گزینه در یک خط',
  SECTION: 'بخش',
  HELP_TEXT: 'راهنمای زیر فیلد',
  FORMULA: 'فرمول',
  FORMULA_HINT: 'فقط کلید فیلدهای عددی، عدد و + - * / ( )',
  IS_REQUIRED: 'پر کردن اجباری است',
  REQUIRED_STAGES: 'اجباری از این مرحله‌های قیف',
  REQUIRED_STAGES_HINT:
    'معامله تا این فیلد پر نشود، به مرحله‌های انتخاب‌شده نمی‌رود.',
  IS_PORTAL_VISIBLE: 'در پورتال مشتری نمایش داده شود',
  IN_PORTAL: 'در پورتال',
  PORTAL_HINT: 'مشتری فقط می‌بیند و نمی‌تواند تغییر دهد',
  VISIBLE_ROLES: 'فقط این نقش‌ها ببینند (خالی = همه)',
  CONDITION_FIELD: 'نمایش وقتی این فیلد',
  CONDITION_VALUE: 'برابر این مقدار باشد',
  NO_CONDITION: 'همیشه نمایش بده',
  ARCHIVE: 'بایگانی',
  RESTORE: 'بازگردانی',
  MOVE_UP: (label: string) => `بالا بردن ${label}`,
  MOVE_DOWN: (label: string) => `پایین بردن ${label}`,
  ROLE_OWNER: 'مالک',
  ROLE_MANAGER: 'مدیر',
  ROLE_AGENT: 'کارشناس',
} as const);

export const ENTITY_LABELS: Record<CustomFieldEntity, string> = localized({
  contact: 'مخاطب',
  deal: 'معامله',
  ticket: 'تیکت',
  invoice: 'فاکتور',
  order: 'سفارش',
});

export const TYPE_LABELS: Record<CustomFieldType, string> = localized({
  text: 'متن کوتاه',
  long_text: 'متن بلند',
  number: 'عدد',
  date: 'تاریخ',
  datetime: 'تاریخ و ساعت',
  boolean: 'بله / خیر',
  select: 'یک گزینه از فهرست',
  multi_select: 'چند گزینه از فهرست',
  contact_ref: 'ارجاع به مخاطب',
  product_ref: 'ارجاع به محصول',
  computed: 'محاسباتی (فرمول)',
});

export const FIELD_KEY_MAX_LENGTH = 40;
export const FIELD_LABEL_MAX_LENGTH = 80;
