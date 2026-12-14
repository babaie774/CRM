import { localized } from '@/shared/i18n/localized';
import type { TaskPriority, TaskView } from '@/api';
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
