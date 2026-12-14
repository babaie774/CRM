import { localized } from '@/shared/i18n/localized';

export const INBOX_PATHS = {
  inbox: '/inbox',
  settings: '/settings/inbox',
  contact: (id: string) => `/contacts/${id}`,
  lead: (id: string) => `/leads/${id}`,
  conversation: (id: string) => `/inbox?id=${id}`,
};

export const INBOX_TEXT = localized({
  TITLE: 'صندوق پیام',
  HINT: 'گفت‌وگوهای سایت و پیام‌رسان‌ها در یک جا. هر گفت‌وگو یک مسئول دارد و با مخاطب یا لید وصل می‌شود.',
  SETTINGS_LINK: 'کانال‌های پیام',
  SEARCH: 'جست‌وجو در نام، شماره یا متن',
  SEARCH_BUTTON: 'جست‌وجو',
  STATUS: 'وضعیت',
  CHANNEL: 'کانال',
  ALL: 'همه',
  LOAD_ERROR: 'بارگیری انجام نشد. دوباره امتحان کنید.',
  EMPTY: 'گفت‌وگویی با این فیلترها نیست.',
  PICK: 'یک گفت‌وگو را از فهرست انتخاب کنید.',
  UNKNOWN_VISITOR: 'بازدیدکننده ناشناس',
  UNREAD: 'پیام خوانده‌نشده',
  NO_OWNER: 'بدون مسئول',
  OWNER: 'مسئول',
  CONTACT: 'مخاطب',
  LEAD: 'لید',
  OPEN_LEAD: 'دیدن لید',
  PHONE: 'شماره',
  BACK: 'بازگشت به فهرست',
  CLAIM: 'برداشتن گفت‌وگو',
  TRANSFER: 'ارجاع به همکار',
  CLOSE: 'بستن گفت‌وگو',
  REOPEN: 'باز کردن دوباره',
  LINK: 'وصل به مخاطب',
  REPLY: 'پاسخ',
  NOTE: 'یادداشت داخلی',
  NOTE_HINT: 'یادداشت را فقط همکاران می‌بینند.',
  SEND: 'ارسال',
  MESSAGE: 'متن پیام',
  CLOSED_NOTE: 'این گفت‌وگو بسته است. برای پاسخ، آن را دوباره باز کنید.',
  READ_ONLY_NOTE:
    'این گفت‌وگو مسئول دیگری دارد. فقط می‌توانید یادداشت بگذارید.',
  FAILED: 'ارسال نشد',
  HISTORY: 'تاریخچه',
  TRANSFER_TO: 'همکار',
  TRANSFER_NOTE: 'توضیح برای همکار',
  PICK_CONTACT: 'مخاطب',
  NO_CONTACTS: 'مخاطبی پیدا نشد.',
  SAVE: 'ذخیره',
  CANCEL: 'انصراف',
  CHOOSE: 'انتخاب کنید',
  YOU: 'شما',
  BOT: 'ربات',
  CONTACT_PANEL: 'گفت‌وگوهای پیام‌رسان',
  CONTACT_EMPTY: 'گفت‌وگویی با این مخاطب نیست.',
  /* settings */
  SETTINGS_TITLE: 'کانال‌های پیام',
  SETTINGS_HINT:
    'گفت‌وگوی سایت و ربات‌های تلگرام، بله، ایتا، روبیکا و واتس‌اپ را اینجا وصل کنید.',
  NEW_CHANNEL: 'کانال تازه',
  EDIT_CHANNEL: 'ویرایش کانال',
  NO_CHANNELS: 'هنوز کانالی ساخته نشده.',
  NAME: 'نام کانال',
  KIND: 'نوع',
  IS_ACTIVE: 'کانال فعال است',
  PAUSED: 'متوقف',
  ACTIVE: 'فعال',
  BOT_ENABLED: 'ربات پیش از ارجاع، پرسش‌ها را بپرسد',
  GREETING: 'پیام خوش‌آمد',
  HANDOFF: 'پیام هنگام ارجاع به کارشناس',
  QUESTIONS: 'پرسش‌های ربات',
  ADD_QUESTION: 'افزودن پرسش',
  REMOVE: 'حذف',
  FIELD: 'چه چیزی پرسیده شود',
  PROMPT: 'متن پرسش',
  MEMBERS: 'کارشناس‌های این کانال (نوبتی)',
  MEMBERS_HINT:
    'اگر کسی را انتخاب نکنید، گفت‌وگو در صف می‌ماند تا کسی آن را بردارد.',
  SECRETS: 'اطلاعات اتصال',
  SECRET_SAVED: 'ذخیره شده. برای تغییر، مقدار تازه بنویسید.',
  SECRET_MISSING: 'هنوز وارد نشده',
  MISSING_WARNING: 'تا اطلاعات اتصال کامل نشود، پاسخ‌ها به پیام‌رسان نمی‌رسند.',
  WEBHOOK: 'نشانی وب‌هوک (در تنظیمات ربات وارد کنید)',
  EMBED: 'کد گفت‌وگوی سایت',
  CHAT_LINK: 'نشانی صفحه گفت‌وگو',
  COPY: 'کپی',
  COPIED: 'کپی شد',
} as const);

export const KIND_LABELS = localized({
  website: 'گفت‌وگوی سایت',
  telegram: 'تلگرام',
  bale: 'بله',
  eitaa: 'ایتا',
  rubika: 'روبیکا',
  whatsapp: 'واتس‌اپ',
} as const);

export const STATUS_LABELS = localized({
  bot: 'با ربات',
  open: 'باز',
  closed: 'بسته',
} as const);

export const SCOPE_LABELS = localized({
  mine: 'گفت‌وگوهای من',
  queue: 'در صف',
  all: 'همه',
} as const);

export const BOT_FIELD_LABELS = localized({
  name: 'نام',
  phone: 'شماره موبایل',
  need: 'درخواست',
} as const);

export const SECRET_LABELS = localized({
  botToken: 'توکن ربات',
  phoneNumberId: 'شناسه شماره واتس‌اپ',
  accessToken: 'توکن دسترسی واتس‌اپ',
  verifyToken: 'رمز تأیید وب‌هوک',
} as const);

export const EVENT_LABELS = localized({
  created: 'گفت‌وگو شروع شد',
  handoff: 'ربات گفت‌وگو را به کارشناس سپرد',
  assigned: 'مسئول شد',
  transferred: 'ارجاع شد',
  closed: 'بسته شد',
  reopened: 'دوباره باز شد',
  linked: 'به مخاطب وصل شد',
} as const);

/** Which secrets each kind needs; the website box needs none. */
export const KIND_SECRETS = {
  website: [],
  telegram: ['botToken'],
  bale: ['botToken'],
  eitaa: ['botToken'],
  rubika: ['botToken'],
  whatsapp: ['phoneNumberId', 'accessToken', 'verifyToken'],
} as const;
