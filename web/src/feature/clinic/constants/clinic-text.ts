import { localized } from '@/shared/i18n/localized';
import type { ChipTone } from '@/shared/components/base/Chip';

import type {
  BookingStatus,
  ClinicRole,
  ConsentLevel,
  DepositStatus,
  FormFieldType,
  ReferralStatus,
  VisitSource,
  VisitStatus,
  WaitlistStatus,
  WalletEntryKind,
} from '../hooks/types';

export const CLINIC_PATHS = {
  QUEUE: '/clinic',
  FRONT_DESK: '/clinic/front-desk',
  BOOKINGS: '/clinic/bookings',
  SETTINGS: '/settings/clinic',
  visitOf: (id: string) => `/clinic/visits/${id}`,
  patientOf: (contactId: string) => `/clinic/patients/${contactId}`,
};

export const ROLE_LABELS: Record<ClinicRole, string> = localized({
  doctor: 'پزشک',
  nurse: 'پرستار',
  reception: 'منشی',
  cashier: 'صندوق',
});

export const VISIT_STATUS_LABELS: Record<VisitStatus, string> = localized({
  waiting: 'در انتظار',
  in_visit: 'در حال ویزیت',
  checkout: 'در صندوق',
  closed: 'بسته',
  cancelled: 'لغو',
});

export const VISIT_STATUS_TONES: Record<VisitStatus, ChipTone> = {
  waiting: 'warn',
  in_visit: 'info',
  checkout: 'warn',
  closed: 'good',
  cancelled: 'neutral',
};

export const VISIT_SOURCE_LABELS: Record<VisitSource, string> = localized({
  walk_in: 'حضوری',
  booking: 'نوبت',
  referral: 'ارجاع',
});

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = localized({
  booked: 'رزرو',
  checked_in: 'پذیرش شد',
  cancelled: 'لغو',
  late_cancelled: 'لغو دیرهنگام',
  no_show: 'نیامد',
});

export const BOOKING_STATUS_TONES: Record<BookingStatus, ChipTone> = {
  booked: 'info',
  checked_in: 'good',
  cancelled: 'neutral',
  late_cancelled: 'bad',
  no_show: 'bad',
};

export const DEPOSIT_LABELS: Record<DepositStatus, string> = localized({
  none: 'بدون بیعانه',
  paid: 'بیعانه پرداخت شد',
  applied: 'بیعانه به کیف پول رفت',
  refunded: 'بیعانه برگشت',
  forfeited: 'بیعانه سوخت',
});

export const REFERRAL_STATUS_LABELS: Record<ReferralStatus, string> = localized(
  {
    open: 'باز',
    accepted: 'پذیرفته',
    cancelled: 'لغو',
  }
);

export const WAITLIST_STATUS_LABELS: Record<WaitlistStatus, string> = localized(
  {
    waiting: 'در انتظار',
    offered: 'وقت پیشنهاد شد',
    booked: 'نوبت گرفت',
    removed: 'حذف شد',
  }
);

export const WALLET_KIND_LABELS: Record<WalletEntryKind, string> = localized({
  charge: 'شارژ',
  deposit: 'بیعانه',
  spend: 'پرداخت',
  refund: 'برگشت وجه',
  penalty: 'جریمه',
  adjust: 'اصلاح دستی',
});

export const CONSENT_LEVEL_LABELS: Record<ConsentLevel, string> = localized({
  general: 'عمومی',
  clinical: 'درمانی',
});

export const FIELD_TYPE_LABELS: Record<FormFieldType, string> = localized({
  text: 'متن',
  number: 'عدد',
  choice: 'انتخابی',
  check: 'بله/خیر',
});

export const toOptions = <T extends string>(labels: Record<T, string>) =>
  (Object.keys(labels) as T[]).map(value => ({ value, label: labels[value] }));

export const CLINIC_TEXT = localized({
  QUEUE_TITLE: 'پذیرش و صف',
  FRONT_DESK_TITLE: 'صندوق و ارجاع‌ها',
  BOOKINGS_TITLE: 'نوبت‌های کلینیک',
  SETTINGS_TITLE: 'تنظیمات کلینیک',
  PATIENT_TITLE: 'پرونده بیمار',
  VISIT_TITLE: 'مراجعه',
  CHECK_IN: 'پذیرش بیمار',
  CHECK_IN_SAVE: 'ثبت پذیرش',
  PATIENT: 'بیمار',
  NO_CONTACT: 'بیماری پیدا نشد',
  DOCTOR: 'پزشک',
  SERVICE: 'خدمت',
  NOTE: 'یادداشت پذیرش',
  NOTE_PLAIN: 'یادداشت',
  DAY: 'روز',
  ALL_DOCTORS: 'همه پزشکان',
  MY_QUEUE: 'صف من',
  STATUS: 'وضعیت',
  SOURCE: 'نوع مراجعه',
  CHECKED_IN_AT: 'ساعت پذیرش',
  ACTIONS: 'کار بعدی',
  START: 'فراخوان به اتاق',
  OPEN: 'باز کردن',
  CANCEL: 'لغو',
  QUEUE_EMPTY: 'امروز کسی در این صف نیست.',
  QUEUE_ERROR: 'صف بارگیری نشد.',
  NO_VALUE: '—',
  NOT_MEMBER:
    'شما هنوز در کادر کلینیک نقشی ندارید. مدیر از تنظیمات کلینیک نقش شما را تعیین می‌کند.',
  NO_SERVICES:
    'هنوز خدمتی تعریف نشده. مدیر از تنظیمات کلینیک خدمت‌ها را اضافه می‌کند.',
  RECORD: 'نتیجه ویزیت',
  FINDINGS: 'یافته‌ها',
  ACTIONS_DONE: 'اقدام‌های انجام‌شده',
  FOLLOW_UP: 'توصیه بعدی',
  CONFIDENTIAL: 'محرمانه (فقط پزشک همین ویزیت ببیند)',
  SAVE_RECORD: 'ذخیره نتیجه ویزیت',
  RECORD_SAVED: 'ذخیره شد.',
  RECORD_HIDDEN: 'اطلاعات درمانی برای نقش شما نمایش داده نمی‌شود.',
  START_FIRST: 'نتیجه ویزیت بعد از فراخوان بیمار به اتاق ثبت می‌شود.',
  RECORD_READ_ONLY: 'فقط پزشک همین ویزیت می‌تواند نتیجه را ثبت کند.',
  FINISH: 'پایان ویزیت',
  IS_BILLED: 'هزینه خدمت در صندوق گرفته شود',
  EXTRA_AMOUNT: 'هزینه اضافه (تومان)',
  NEXT_IN_DAYS: 'نوبت بعدی تا چند روز دیگر',
  FINISH_SAVE: 'پایان ویزیت و ارسال به پذیرش',
  REFER: 'ارجاع',
  TO_DOCTOR: 'پزشک مقصد',
  TO_DEPARTMENT: 'یا بخش مقصد',
  REASON: 'دلیل ارجاع',
  REFER_SAVE: 'ثبت ارجاع',
  NONE: 'هیچ‌کدام',
  AMOUNT_DUE: 'مانده پرداخت',
  NEXT_BOOKING: 'نوبت بعدی',
  NEEDS_NEXT: (days: string) => `تا ${days} روز دیگر`,
  NEXT_BOOKED: 'گرفته شد',
  INVOICE: 'صدور فاکتور',
  PAY_WALLET: 'پرداخت از کیف پول',
  BOOK_NEXT: 'ثبت نوبت بعدی',
  CLOSE: 'بستن پرونده مراجعه',
  CHECKOUT_PANEL: 'منتظر صندوق یا نوبت بعدی',
  CHECKOUT_EMPTY: 'کسی منتظر صندوق نیست.',
  REFERRALS_PANEL: 'ارجاع‌های باز',
  REFERRALS_EMPTY: 'ارجاع بازی نیست.',
  FROM: 'از',
  TO: 'به',
  ACCEPT: 'پذیرش در صف',
  WHEN: 'زمان',
  BOOKINGS_FROM: 'از روز',
  NEW_BOOKING: 'نوبت تازه',
  DEPOSIT: 'بیعانه',
  DEPOSIT_PAID: 'بیعانه پرداختی (تومان)',
  DEPOSIT_NEEDED: (amount: string) => `بیعانه این خدمت: ${amount}`,
  RECORD_DEPOSIT: 'ثبت بیعانه',
  MOVE: 'جابه‌جایی',
  NEW_TIME: 'زمان تازه',
  BY_CLINIC: 'به درخواست کلینیک (بدون سقف و جریمه)',
  NO_SHOW: 'نیامد',
  ARRIVED: 'پذیرش',
  SAVE: 'ذخیره',
  BOOKINGS_EMPTY: 'در این هفته نوبتی نیست.',
  BOOKINGS_ERROR: 'نوبت‌ها بارگیری نشد.',
  CANCEL_RESULT: (refund: string, fee: string, offered: string) =>
    `برگشت به کیف پول: ${refund}، جریمه: ${fee}، پیشنهاد به ${offered} نفر از فهرست انتظار`,
  WAITLIST: 'فهرست انتظار',
  WAITLIST_ADD: 'افزودن به فهرست انتظار',
  WAITLIST_EMPTY: 'کسی در فهرست انتظار نیست.',
  OFFERED_AT: (time: string) => `پیشنهاد: ${time}`,
  REMOVE: 'حذف',
  ANY: 'فرقی ندارد',
  WALLET: 'کیف پول',
  BALANCE: 'موجودی',
  WALLET_KIND: 'نوع تراکنش',
  AMOUNT: 'مبلغ (تومان)',
  WALLET_SAVE: 'ثبت تراکنش',
  WALLET_EMPTY: 'تراکنشی ثبت نشده.',
  CONSENTS: 'رضایت‌نامه‌ها',
  CONSENTS_EMPTY: 'رضایت‌نامه‌ای ثبت نشده.',
  CONSENT_TITLE: 'عنوان',
  CONSENT_BODY: 'متن رضایت‌نامه',
  SIGNED_BY: 'نام امضاکننده',
  LEVEL: 'سطح دسترسی',
  CONSENT_FROM_SERVICE: 'متن از خدمت',
  CONSENT_CUSTOM: 'متن دلخواه',
  CONSENT_SAVE: 'ثبت رضایت امضاشده',
  VERSION: (version: string) => `نسخه ${version}`,
  VISITS: 'مراجعه‌ها',
  VISITS_EMPTY: 'مراجعه‌ای ثبت نشده.',
  BOOKINGS: 'نوبت‌ها',
  RECORDS: 'سوابق درمانی',
  RECORDS_EMPTY: 'سابقه درمانی ثبت نشده.',
  REFERRALS: 'ارجاع‌ها',
  ACCESS_LOG: 'گزارش دسترسی به اطلاعات درمانی',
  ACCESS_EMPTY: 'هنوز کسی سوابق را باز نکرده.',
  WHO: 'چه کسی',
  CONTACT_PAGE: 'صفحه مخاطب',
  PATIENT_ERROR: 'پرونده بیمار بارگیری نشد.',
  VISIT_ERROR: 'مراجعه بارگیری نشد.',
  SETTINGS_PANEL: 'روند پذیرش و قوانین نوبت',
  HAS_WAITING: 'بیمار اول در صف انتظار می‌ماند (خاموش: مستقیم به اتاق)',
  HAS_CHECKOUT: 'بعد از ویزیت، بیمار به صندوق می‌رود',
  CANCEL_HOURS: 'لغو یا جابه‌جایی رایگان تا چند ساعت قبل',
  LATE_FEE: 'جریمه لغو دیرهنگام بدون بیعانه (تومان)',
  MAX_RESCHEDULES: 'سقف جابه‌جایی هر نوبت',
  OFFER_COUNT: 'وقت خالی به چند نفر از فهرست انتظار پیشنهاد شود',
  CONFIDENTIAL_DEFAULT: 'نتیجه ویزیت به‌طور پیش‌فرض محرمانه باشد',
  ECONOMY: 'نسخه‌ی ساده‌ی درمانگاه (فقط پذیرش، نوبت‌ها، بیماران و پرداخت)',
  ECONOMY_HINT:
    'برای درمانگاه کوچک: منوی کناری فقط صفحه‌های روزانه را نشان می‌دهد. بقیه‌ی بخش‌ها از آدرس مستقیم و تنظیمات در دسترس می‌مانند.',
  MEMBERS: 'کادر کلینیک',
  MEMBERS_EMPTY: 'هنوز کسی نقش کلینیکی ندارد.',
  USER: 'همکار',
  ROLE: 'نقش',
  DEPARTMENT: 'بخش',
  CAN_SEE_CLINICAL: 'اطلاعات درمانی را ببیند',
  CLINICAL_YES: 'می‌بیند',
  CLINICAL_NO: 'نمی‌بیند',
  SERVICES: 'خدمات',
  NEW_SERVICE: 'خدمت تازه',
  EDIT: 'ویرایش',
  NAME: 'نام خدمت',
  DURATION: 'مدت (دقیقه)',
  PRICE: 'قیمت (تومان)',
  SERVICE_DEPOSIT: 'بیعانه رزرو (تومان)',
  FOLLOW_UP_DAYS: 'نوبت بعدی پیشنهادی (روز)',
  IS_ACTIVE: 'فعال',
  INACTIVE: 'غیرفعال',
  CONSENT_TEXT: 'متن رضایت‌نامه این خدمت',
  FORM_FIELDS: 'فرم اختصاصی ویزیت',
  FIELD_LABEL: 'عنوان فیلد',
  FIELD_TYPE: 'نوع',
  FIELD_OPTIONS: 'گزینه‌ها (با ویرگول)',
  ADD_FIELD: 'افزودن فیلد',
  MINUTES: (value: string) => `${value} دقیقه`,
  YES: 'بله',
  NO: 'خیر',
  CLINIC_LINK: 'پرونده کلینیک',
} as const);
