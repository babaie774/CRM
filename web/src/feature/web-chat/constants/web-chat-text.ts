import { localized } from '@/shared/i18n/localized';

export const WEB_CHAT_TEXT = localized({
  TITLE: 'گفت‌وگوی آنلاین',
  MESSAGE: 'پیام شما',
  SEND: 'ارسال',
  LOAD_ERROR: 'این گفت‌وگو در دسترس نیست.',
  EMPTY: 'سلام! سؤالتان را بنویسید، پاسخ می‌دهیم.',
  YOU: 'شما',
  TEAM: 'پشتیبانی',
  HISTORY: 'پیام‌ها',
} as const);

/** The visitor's id stays in this browser so the chat survives a reload. */
export const VISITOR_KEY_PREFIX = 'crm-chat-visitor:';
