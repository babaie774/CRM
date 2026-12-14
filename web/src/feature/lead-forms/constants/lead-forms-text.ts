import type { FormFieldMode, LeadFormFields } from '../hooks/types';

export const FIELD_MODE_LABELS: Record<FormFieldMode, string> = {
  hidden: 'نشان داده نشود',
  optional: 'اختیاری',
  required: 'الزامی',
};

export const OPTIONAL_FIELD_LABELS: Record<keyof LeadFormFields, string> = {
  email: 'ایمیل',
  city: 'شهر',
  need: 'نیاز یا پیام',
};

export const LEAD_FORMS_TEXT = {
  TITLE: 'فرم‌های وب',
  HINT: 'هر فرم یک لینک عمومی دارد. آن را در سایت یا صفحه اینستاگرام بگذارید؛ هر ارسال یک لید تازه می‌سازد و به کارشناس می‌رسد.',
  NEW: 'فرم تازه',
  EDIT: 'ویرایش فرم',
  EMPTY: 'هنوز فرمی ساخته نشده است',
  LOAD_ERROR: 'دریافت فرم‌ها ممکن نشد',
  ACTIVE: 'فعال',
  INACTIVE: 'غیرفعال',
  STATS: (accepted: string, rejected: string) =>
    `${accepted} لید در ۳۰ روز گذشته، ${rejected} ارسال اسپم کنار گذاشته شد`,
  LINK: 'لینک عمومی',
  EMBED: 'کد جاسازی در سایت',
  EMBED_HINT:
    'برای وصل شدن لیدها به کمپین، به انتهای لینک ?utm_campaign=شناسه را اضافه کنید',
  COPY: 'کپی',
  COPIED: 'کپی شد',
  ROTATE: 'لینک تازه',
  ROTATE_TITLE: 'ساختن لینک تازه',
  ROTATE_MESSAGE:
    'لینک فعلی دیگر کار نمی‌کند و باید لینک تازه را در سایت بگذارید. ادامه می‌دهید؟',
  DELETE: 'حذف',
  DELETE_TITLE: 'حذف فرم',
  DELETE_MESSAGE: (name: string) =>
    `فرم «${name}» حذف شود؟ لیدهایی که با آن آمده‌اند می‌مانند.`,
  NAME: 'نام داخلی فرم',
  FORM_TITLE: 'عنوان بالای فرم',
  DESCRIPTION: 'توضیح زیر عنوان',
  SOURCE: 'منبع لید',
  SOURCE_HINT: 'روی لیدهای این فرم نوشته می‌شود، مثلاً «سایت»',
  CAMPAIGN: 'کمپین',
  NO_CAMPAIGN: 'بدون کمپین',
  SUCCESS: 'پیام پس از ارسال',
  FIELDS: 'فیلدها',
  FIELDS_HINT: 'نام و شماره موبایل همیشه پرسیده می‌شوند',
  IS_ACTIVE: 'فرم فعال است و ارسال می‌پذیرد',
  SAVE: 'ذخیره فرم',
} as const;

export const PUBLIC_FORM_TEXT = {
  NAME: 'نام و نام خانوادگی',
  PHONE: 'شماره موبایل',
  EMAIL: 'ایمیل',
  CITY: 'شهر',
  NEED: 'نیاز یا پیام شما',
  HONEYPOT: 'وب‌سایت (خالی بگذارید)',
  SUBMIT: 'ارسال',
  LOADING: 'در حال بارگذاری فرم…',
  NOT_FOUND: 'این فرم پیدا نشد یا دیگر فعال نیست.',
  DEFAULT_SUCCESS: 'اطلاعات شما رسید. به‌زودی با شما تماس می‌گیریم.',
} as const;
