import { localized } from '@/shared/i18n/localized';
import type { FormFieldMode, LeadFormFields } from '../hooks/types';

export const FIELD_MODE_LABELS: Record<FormFieldMode, string> = localized({
  hidden: 'نشان داده نشود',
  optional: 'اختیاری',
  required: 'الزامی',
});

export const OPTIONAL_FIELD_LABELS: Record<keyof LeadFormFields, string> =
  localized({
    email: 'ایمیل',
    city: 'شهر',
    need: 'نیاز یا پیام',
  });

export const LEAD_FORMS_TEXT = localized({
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
  MULTI_STEP: 'فرم چندمرحله‌ای: اول نام و شماره (فوراً ذخیره می‌شود)، بعد بقیه',
  BOOKING: 'در پایان، مشتری خودش جلسه فروش رزرو کند',
  BOOKING_TITLE: 'عنوان جلسه در تقویم',
  BOOKING_DEFAULT_TITLE: 'جلسه معرفی',
  BOOKING_USERS: 'کارشناس‌هایی که از وقت آزادشان رزرو می‌شود',
  BOOKING_MINUTES: 'مدت هر جلسه (دقیقه)',
  BOOKING_DAYS: 'تا چند روز آینده',
  BOOKING_START: 'شروع ساعت کاری',
  BOOKING_END: 'پایان ساعت کاری',
  BOOKING_DAYS_OF_WEEK: 'روزهای کاری',
  BOOKING_HINT:
    'ساعت‌ها به وقت تهران است. وقتی پر است که کارشناس در تقویم نوبت دیگری داشته باشد.',
  STEPS_BADGE: 'چندمرحله‌ای',
  BOOKING_BADGE: 'رزرو جلسه',
} as const);

/** Saturday first, as the Iranian week runs; values are JavaScript day numbers. */
export const WEEKDAY_OPTIONS = localized([
  { value: 6, label: 'شنبه' },
  { value: 0, label: 'یکشنبه' },
  { value: 1, label: 'دوشنبه' },
  { value: 2, label: 'سه‌شنبه' },
  { value: 3, label: 'چهارشنبه' },
  { value: 4, label: 'پنجشنبه' },
  { value: 5, label: 'جمعه' },
]);

export const PUBLIC_FORM_TEXT = localized({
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
  NEXT: 'مرحله بعد',
  STEP_OF: (step: number, total: number) => `مرحله ${step} از ${total}`,
  DETAILS_TITLE: 'کمی بیشتر بگویید',
  BOOKING_TITLE: 'یک وقت برای جلسه معرفی انتخاب کنید',
  BOOKING_HINT: (minutes: number) => `هر جلسه ${minutes} دقیقه است.`,
  NO_SLOTS: 'فعلاً وقت آزادی نیست. به‌زودی با شما تماس می‌گیریم.',
  BOOK: 'رزرو این وقت',
  BOOKED_AT: 'زمان جلسه:',
  SLOTS_LOADING: 'در حال یافتن وقت‌های آزاد…',
} as const);
