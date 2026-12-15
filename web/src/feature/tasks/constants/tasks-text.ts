import { localized } from '@/shared/i18n/localized';
import type { TaskPriority, TaskRecurrence, TaskStatus, TaskView } from '@/api';
import type { ChipTone } from '@/shared/components/base/Chip';

export const TASKS_TEXT = localized({
  TITLE: 'وظایف',
  NEW: 'وظیفه تازه',
  TASK_TITLE: 'عنوان',
  DUE: 'موعد',
  PRIORITY: 'اولویت',
  ASSIGNEE: 'مسئول',
  CONTACT: 'مخاطب',
  DESCRIPTION: 'توضیح',
  SAVE: 'ذخیره',
  DONE: 'انجام شد',
  RESULT: 'نتیجه کار',
  RESULT_HINT: 'مثلاً: تماس گرفتم، فردا جلسه داریم',
  COMPLETE_TITLE: 'ثبت انجام وظیفه',
  EMPTY: 'وظیفه‌ای در این فهرست نیست',
  LOAD_ERROR: 'دریافت وظایف ممکن نشد',
  OVERDUE: 'عقب‌افتاده',
  VIEWS_LABEL: 'نمای وظایف',
} as const);

export const VIEW_TABS: { view: TaskView; label: string }[] = localized([
  { view: 'today', label: 'امروز' },
  { view: 'overdue', label: 'عقب‌افتاده' },
  { view: 'upcoming', label: 'آینده' },
  { view: 'open', label: 'همه باز' },
  { view: 'done', label: 'انجام‌شده' },
]);

export const PRIORITY_LABELS: Record<TaskPriority, string> = localized({
  low: 'کم',
  normal: 'عادی',
  high: 'زیاد',
  urgent: 'فوری',
});

export const PRIORITY_TONES: Record<TaskPriority, ChipTone> = {
  low: 'neutral',
  normal: 'info',
  high: 'warn',
  urgent: 'bad',
};

export const TASK_PATHS = {
  list: '/tasks',
  create: '/tasks/new',
  calendar: '/tasks/calendar',
  appointments: '/appointments',
  one: (id: string) => `/tasks/${id}`,
  contact: (id: string) => `/contacts/${id}`,
};

/** The task page, the full form and the calendar (07.01–07.08). */
export const TASK_TEXT = localized({
  NOT_FOUND: 'این وظیفه پیدا نشد.',
  DETAILS: 'جزئیات وظیفه',
  EDIT: 'ویرایش',
  CLOSE_EDIT: 'بستن ویرایش',
  CANCEL: 'لغو وظیفه',
  REOPEN: 'باز کردن دوباره',
  DELETE: 'حذف وظیفه',
  DELETE_CONFIRM: 'این وظیفه به سطل بازیافت می‌رود.',
  STATUS: 'وضعیت',
  REMIND: 'یادآوری',
  REMIND_HINT: 'زمانی که اعلان یادآوری فرستاده شود؛ باید پیش از موعد باشد.',
  RECURRENCE: 'تکرار',
  ASSIGNEE_SELF: 'خودم',
  CONTACT_EMPTY: 'مخاطبی پیدا نشد.',
  COMPLETED_AT: 'انجام شده در',
  CREATED_AT: 'ثبت',
  NONE: '—',
  CREATE: 'ثبت وظیفه',
  CALENDAR: 'تقویم',
  LIST: 'فهرست',
  FILTER_ASSIGNEE: 'مسئول',
  FILTER_PRIORITY: 'اولویت',
  FILTER_SEARCH: 'جست‌وجو در عنوان',
  ALL: 'همه',
  WEEK_PREV: 'هفته قبل',
  WEEK_NEXT: 'هفته بعد',
  WEEK_THIS: 'این هفته',
  WEEK_RANGE: (from: string, to: string) => `${from} تا ${to}`,
  DAY_EMPTY: 'کاری برای این روز نیست.',
  APPOINTMENT: 'قرار',
  TASK: 'وظیفه',
  CALENDAR_ERROR: 'تقویم دریافت نشد. دوباره تلاش کنید.',
} as const);

export const STATUS_LABELS: Record<TaskStatus, string> = localized({
  open: 'باز',
  done: 'انجام‌شده',
  cancelled: 'لغو‌شده',
});

export const STATUS_TONES: Record<TaskStatus, ChipTone> = {
  open: 'info',
  done: 'good',
  cancelled: 'neutral',
};

export const RECURRENCE_LABELS: Record<TaskRecurrence, string> = localized({
  none: 'بدون تکرار',
  daily: 'هر روز',
  weekly: 'هر هفته',
  monthly: 'هر ماه',
});
