import { localized } from '@/shared/i18n/localized';

export const SERVICE_PATHS = {
  jobs: '/services',
  job: (id: string) => `/services/${id}`,
  sessions: '/group-sessions',
  session: (id: string) => `/group-sessions/${id}`,
  documents: '/documents',
  document: (id: string) => `/documents/${id}`,
  checklists: '/settings/service-checklists',
  contact: (id: string) => `/contacts/${id}`,
};

export const SERVICES_TEXT = localized({
  LOAD_ERROR: 'بارگیری انجام نشد. دوباره امتحان کنید.',
  SAVE: 'ذخیره',
  CANCEL: 'انصراف',
  CHOOSE: 'انتخاب کنید',
  ALL: 'همه',
  MINE: 'خدمت‌های من',
  STATUS: 'وضعیت',
  CONTACT: 'مخاطب',
  NO_CONTACTS: 'مخاطبی پیدا نشد.',
  OWNER: 'مسئول',
  DUE: 'مهلت',
  TITLE_FIELD: 'عنوان',
  REMOVE: 'حذف',
  /* jobs */
  JOBS_TITLE: 'اجرای خدمت',
  JOBS_HINT:
    'هر خدمت مرحله‌به‌مرحله تیک می‌خورد و در پایان، مشتری دریافت آن را در پورتال تأیید می‌کند.',
  NEW_JOB: 'خدمت تازه',
  NO_JOBS: 'خدمتی با این فیلترها نیست.',
  CHECKLIST: 'چک‌لیست',
  NO_CHECKLIST: 'بدون چک‌لیست (مرحله‌ها را بنویسید)',
  STEPS_TEXT: 'مرحله‌ها (هر خط یک مرحله)',
  NEEDS_CONFIRMATION: 'مشتری دریافت خدمت را در پورتال تأیید کند',
  STEPS: 'مرحله‌ها',
  PROGRESS: (done: number, total: number) => `${done} از ${total} مرحله`,
  DONE_BY: 'انجام شد توسط',
  RESULT: 'نتیجه',
  ASSIGNEE: 'انجام‌دهنده',
  NOBODY: 'خود مسئول',
  MARK_DONE: 'انجام شد',
  UNDO: 'برگرداندن',
  FINISH: 'پایان خدمت',
  CANCEL_JOB: 'لغو خدمت',
  CUSTOMER_ANSWER: 'پاسخ مشتری',
  WAITING: 'منتظر تأیید مشتری',
  /* sessions */
  SESSIONS_TITLE: 'جلسه‌های گروهی',
  SESSIONS_HINT:
    'یک جلسه برای چند نفر، با ظرفیت، حضور و غیاب و کم شدن از سهمیه هر نفر.',
  NEW_SESSION: 'جلسه تازه',
  EDIT_SESSION: 'ویرایش جلسه',
  NO_SESSIONS: 'جلسه‌ای ثبت نشده.',
  UPCOMING: 'فقط جلسه‌های پیش رو',
  STARTS: 'شروع',
  ENDS: 'پایان',
  CAPACITY: 'ظرفیت',
  PLACE: 'مکان',
  BOOKED: (booked: number, capacity: number) => `${booked} از ${capacity} نفر`,
  PRESENT: (count: number) => `${count} نفر حاضر`,
  ATTENDEES: 'شرکت‌کننده‌ها',
  ADD_ATTENDEE: 'افزودن شرکت‌کننده',
  CREDIT: 'از سهمیه',
  NO_CREDIT: 'بدون سهمیه',
  CREDIT_LEFT: (left: number) => `${left} جلسه مانده`,
  ATTENDANCE: 'حضور',
  NO_ATTENDEES: 'هنوز کسی ثبت نشده.',
  /* credits */
  CREDITS: 'سهمیه جلسه‌ها',
  ADD_CREDIT: 'افزودن سهمیه',
  CREDIT_TOTAL: 'تعداد جلسه',
  CREDIT_USED: (used: number, total: number) =>
    `${used} از ${total} استفاده شده`,
  NO_CREDITS: 'سهمیه‌ای ثبت نشده.',
  /* documents */
  DOCS_TITLE: 'درخواست مدارک',
  DOCS_HINT:
    'مدارک یا پاسخ‌هایی که مشتری باید از پورتال بفرستد. هر مورد جدا بررسی و تأیید یا رد می‌شود.',
  NEW_DOC: 'درخواست تازه',
  NO_DOCS: 'درخواستی با این فیلترها نیست.',
  NOTE: 'توضیح برای مشتری',
  ITEMS: 'موردها',
  ITEM_LABEL: 'نام مورد',
  ITEM_KIND: 'نوع',
  ITEM_REQUIRED: 'اجباری',
  ADD_ITEM: 'افزودن مورد',
  ACCEPT: 'تأیید',
  REJECT: 'رد',
  REJECT_NOTE: 'دلیل رد (به مشتری نشان داده می‌شود)',
  DOWNLOAD: 'دریافت فایل',
  SENT_AT: 'فرستاده شده',
  OPTIONAL: 'اختیاری',
  ITEMS_DONE: (done: number, total: number) => `${done} از ${total} تأیید شده`,
  /* checklists */
  CHECKLISTS_TITLE: 'چک‌لیست‌های خدمت',
  CHECKLISTS_HINT:
    'مرحله‌های ثابت هر نوع خدمت؛ هنگام ساختن خدمت، مرحله‌ها از اینجا کپی می‌شوند.',
  NEW_CHECKLIST: 'چک‌لیست تازه',
  EDIT: 'ویرایش',
  NAME: 'نام',
  IS_ACTIVE: 'فعال است',
  INACTIVE: 'غیرفعال',
  STEP_LABEL: 'مرحله',
  STEP_HINT: 'راهنما',
  ADD_STEP: 'افزودن مرحله',
  NO_CHECKLISTS: 'چک‌لیستی ساخته نشده.',
  /* contact panel */
  CONTACT_PANEL: 'خدمت‌ها، جلسه‌ها و مدارک',
  OPEN_ITEMS: 'خدمت‌ها',
  DOC_ITEMS: 'درخواست‌های مدرک',
} as const);

export const JOB_STATUS_LABELS = localized({
  open: 'در حال انجام',
  done: 'منتظر تأیید مشتری',
  confirmed: 'تأیید شده',
  disputed: 'اعتراض مشتری',
  cancelled: 'لغو شده',
} as const);

export const JOB_STATUS_TONES = {
  open: 'info',
  done: 'warn',
  confirmed: 'good',
  disputed: 'bad',
  cancelled: 'neutral',
} as const;

export const SESSION_STATUS_LABELS = localized({
  scheduled: 'برنامه‌ریزی شده',
  held: 'برگزار شد',
  cancelled: 'لغو شده',
} as const);

export const ATTENDANCE_LABELS = localized({
  booked: 'ثبت‌نام شده',
  present: 'حاضر',
  absent: 'غایب',
  excused: 'غیبت موجه',
} as const);

export const DOC_STATUS_LABELS = localized({
  open: 'منتظر مدارک',
  in_review: 'منتظر بررسی',
  complete: 'کامل',
} as const);

export const DOC_STATUS_TONES = {
  open: 'warn',
  in_review: 'info',
  complete: 'good',
} as const;

export const ITEM_STATUS_LABELS = localized({
  missing: 'فرستاده نشده',
  submitted: 'منتظر بررسی',
  accepted: 'تأیید شده',
  rejected: 'رد شده',
} as const);

export const ITEM_STATUS_TONES = {
  missing: 'neutral',
  submitted: 'info',
  accepted: 'good',
  rejected: 'bad',
} as const;

export const ITEM_KIND_LABELS = localized({
  file: 'فایل',
  text: 'متن کوتاه',
} as const);
