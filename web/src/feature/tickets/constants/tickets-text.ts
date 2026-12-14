import { localized } from '@/shared/i18n/localized';
import type {
  TicketChannel,
  TicketPriority,
  TicketStatus,
  TicketView,
} from '@/api';
import type { ChipTone } from '@/shared/components/base/Chip';

export const TICKETS_TEXT = localized({
  TITLE: 'تیکت‌های پشتیبانی',
  NEW: 'تیکت تازه',
  SEARCH: 'جست‌وجو در موضوع یا شماره تیکت',
  VIEWS_LABEL: 'نمای صف تیکت',
  EMPTY: 'تیکتی در این صف نیست',
  LOAD_ERROR: 'دریافت تیکت‌ها ممکن نشد',
  SUBJECT: 'موضوع',
  DESCRIPTION: 'شرح درخواست',
  PRIORITY: 'اولویت',
  CHANNEL: 'راه دریافت',
  CATEGORY: 'دسته',
  NO_CATEGORY: 'بدون دسته',
  CONTACT: 'مخاطب',
  CONTACT_EMPTY: 'مخاطبی پیدا نشد',
  SAVE: 'ثبت تیکت',
  UNASSIGNED: 'بدون مسئول',
  BREACHED: 'مهلت گذشته',
  DUE_PREFIX: 'مهلت حل',
  ACTIVE_STAT: 'تیکت باز',
  ACTIVE_NOTE: 'همه تیکت‌هایی که هنوز حل نشده‌اند',
  UNASSIGNED_STAT: 'بدون مسئول',
  UNASSIGNED_NOTE: 'در صف، منتظر برداشتن',
  BREACHED_STAT: 'مهلت گذشته',
  BREACHED_NOTE: 'باز و دیرتر از مهلت پاسخ یا حل',
  ON_TIME_STAT: 'حل‌شده در مهلت',
  ON_TIME_NOTE: (count: string) => `از ${count} تیکت حل‌شده در ۳۰ روز گذشته`,
  SATISFACTION_STAT: 'میانگین رضایت',
  SATISFACTION_NOTE: 'از ۵، در ۳۰ روز گذشته',
  NO_DATA: '—',
} as const);

export const TICKET_DETAIL_TEXT = localized({
  BACK: 'بازگشت به صف',
  LOAD_ERROR: 'دریافت تیکت ممکن نشد',
  INFO: 'مشخصات',
  STATUS: 'وضعیت',
  ASSIGNEE: 'مسئول',
  FIRST_RESPONSE_DUE: 'مهلت پاسخ اول',
  RESOLVE_DUE: 'مهلت حل',
  RESPONDED: 'پاسخ اول',
  NOT_YET: 'هنوز نه',
  ESCALATION: 'سطح ارجاع',
  TAKE: 'برداشتن تیکت',
  RELEASE: 'برگرداندن به صف',
  ESCALATE: 'ارجاع به مدیر',
  ESCALATE_NOTE: 'دلیل ارجاع',
  MESSAGES: 'گفت‌وگو و یادداشت‌ها',
  NO_MESSAGES: 'هنوز پیامی ثبت نشده است',
  REPLY: 'متن پاسخ یا یادداشت',
  INTERNAL: 'یادداشت داخلی (مشتری نمی‌بیند)',
  INTERNAL_BADGE: 'داخلی',
  SEND: 'ثبت',
  MOVE_TO: 'تغییر وضعیت',
  RATING: 'رضایت مشتری',
  SCORE: 'امتیاز از ۵',
  COMMENT: 'نظر مشتری',
  REASON: 'علت نارضایتی',
  SAVE_RATING: 'ثبت رضایت',
  SCORE_LINE: (score: string) => `${score} از ۵`,
  CLOSED_NOTE: 'این تیکت بسته شده و فقط قابل مشاهده است',
} as const);

export const VIEW_TABS: { view: TicketView; label: string }[] = localized([
  { view: 'active', label: 'باز' },
  { view: 'mine', label: 'مال من' },
  { view: 'unassigned', label: 'بدون مسئول' },
  { view: 'breached', label: 'مهلت گذشته' },
  { view: 'resolved', label: 'حل‌شده' },
  { view: 'all', label: 'همه' },
]);

export const STATUS_LABELS: Record<TicketStatus, string> = localized({
  open: 'باز',
  in_progress: 'در حال انجام',
  waiting_customer: 'منتظر مشتری',
  resolved: 'حل‌شده',
  closed: 'بسته',
});

export const STATUS_TONES: Record<TicketStatus, ChipTone> = {
  open: 'info',
  in_progress: 'warn',
  waiting_customer: 'neutral',
  resolved: 'good',
  closed: 'neutral',
};

/** Same moves the API allows; the select offers only these. */
export const NEXT_STATUSES: Record<TicketStatus, TicketStatus[]> = {
  open: ['in_progress', 'waiting_customer', 'resolved', 'closed'],
  in_progress: ['waiting_customer', 'resolved', 'closed'],
  waiting_customer: ['in_progress', 'resolved', 'closed'],
  resolved: ['in_progress', 'closed'],
  closed: [],
};

export const PRIORITY_LABELS: Record<TicketPriority, string> = localized({
  low: 'کم',
  normal: 'عادی',
  high: 'زیاد',
  urgent: 'فوری',
});

export const PRIORITY_TONES: Record<TicketPriority, ChipTone> = {
  low: 'neutral',
  normal: 'info',
  high: 'warn',
  urgent: 'bad',
};

export const CHANNEL_LABELS: Record<TicketChannel, string> = localized({
  phone: 'تلفن',
  sms: 'پیامک',
  email: 'ایمیل',
  in_person: 'حضوری',
  portal: 'پورتال',
  other: 'دیگر',
});
