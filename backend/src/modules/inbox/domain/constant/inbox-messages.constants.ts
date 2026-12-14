export const INBOX_MESSAGES = {
  LIST_SEPARATOR: '، ',
  CHANNELS_LOADED: 'کانال‌ها دریافت شد',
  CHANNEL_SAVED: 'کانال ذخیره شد',
  CHANNEL_NOT_FOUND: 'کانال پیدا نشد',
  CHANNEL_INVALID: 'این کانال پیدا نشد یا غیرفعال است',
  CREDENTIALS_MISSING: (fields: string) =>
    `برای این پیام‌رسان این اطلاعات لازم است: ${fields}`,
  MEMBER_INVALID: 'یکی از اعضای انتخاب‌شده کاربر فعال این کسب‌وکار نیست',
  CONVERSATIONS_LOADED: 'گفت‌وگوها دریافت شد',
  CONVERSATION_LOADED: 'گفت‌وگو دریافت شد',
  CONVERSATION_NOT_FOUND: 'گفت‌وگو پیدا نشد',
  CONVERSATION_CLOSED: 'گفت‌وگو بسته است؛ برای پاسخ دوباره بازش کنید',
  NOT_YOURS: 'این گفت‌وگو به همکار دیگری سپرده شده است',
  MESSAGE_SENT: 'پیام فرستاده شد',
  NOTE_SAVED: 'یادداشت ثبت شد',
  SEND_FAILED: (reason: string) => `پیام به پیام‌رسان نرسید: ${reason}`,
  TRANSFERRED: 'گفت‌وگو به همکار سپرده شد',
  CLAIMED: 'گفت‌وگو به شما سپرده شد',
  CLOSED: 'گفت‌وگو بسته شد',
  REOPENED: 'گفت‌وگو دوباره باز شد',
  LINKED: 'گفت‌وگو به مخاطب وصل شد',
  CONTACT_NOT_FOUND: 'مخاطب پیدا نشد',
  USER_INVALID: 'این کاربر عضو فعال این کسب‌وکار نیست',
  RECEIVED: 'دریافت شد',
  TOO_MANY: 'پیام‌ها زیاد است؛ کمی بعد دوباره بنویسید',
  // the chatbot and system lines (25.03)
  DEFAULT_GREETING: 'سلام! برای اینکه بهتر کمکتان کنیم چند سؤال کوتاه داریم.',
  DEFAULT_HANDOFF: 'ممنون. همکاران ما به‌زودی جواب می‌دهند.',
  PHONE_RETRY: 'شماره موبایل درست نیست. لطفاً مثل ۰۹۱۲۱۲۳۴۵۶۷ بنویسید.',
  BOT_SUMMARY_TITLE: 'پاسخ‌های ربات',
  NOTIFY_NEW: 'گفت‌وگوی تازه به شما رسید',
  NOTIFY_TRANSFER: 'گفت‌وگویی به شما سپرده شد',
  LEAD_SOURCE: 'messenger',
  VISITOR: 'بازدیدکننده سایت',
} as const;

/** Labels of the bot answers in the summary note. */
export const BOT_FIELD_LABELS = {
  name: 'نام',
  phone: 'موبایل',
  need: 'نیاز',
} as const;
