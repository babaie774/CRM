import { localized } from '@/shared/i18n/localized';
import { formatNumber as n } from '@/shared/utils/format';

import type {
  CampaignMessageStatus,
  ConditionOperator,
  EnrollmentStatus,
  RuleActionType,
  RuleEntityType,
  RuleEvent,
  SegmentField,
} from '../hooks/types';

/** Labels shared by the workflow and sequence forms. */
export const ACTION_TEXT = localized({
  ACTIONS: 'کارها',
  TYPE: 'نوع کار',
  TEXT: 'متن',
  USER: 'کاربر',
  USER_DEFAULT: 'مسئول رکورد',
  DUE_HOURS: 'مهلت وظیفه (ساعت)',
  TEMPLATE: 'قالب پیامک',
  SEQUENCE: 'توالی پیگیری',
  CHOOSE: 'انتخاب کنید',
  ADD: 'افزودن کار',
  REMOVE: 'حذف کار',
  DELAY_HOURS: 'فاصله از قدم قبل (ساعت)',
  STEP: (index: number) => `قدم ${n(index)}`,
} as const);

export const ACTION_LABELS: Record<RuleActionType, string> = localized({
  create_task: 'ساخت وظیفه',
  notify: 'اعلان به کاربر',
  send_sms: 'ارسال پیامک',
  assign_lead: 'سپردن لید به کاربر',
  enroll_sequence: 'افزودن به توالی پیگیری',
});

export const ENTITY_LABELS: Record<RuleEntityType, string> = localized({
  lead: 'لید',
  deal: 'معامله',
  contact: 'مخاطب',
});

export const EVENT_LABELS: Record<RuleEvent, string> = localized({
  created: 'ساخته شد',
  updated: 'تغییر کرد',
});

export const OPERATOR_LABELS: Record<ConditionOperator, string> = localized({
  equals: 'برابر با',
  not_equals: 'نابرابر با',
  contains: 'شامل',
  at_least: 'دست‌کم',
  at_most: 'حداکثر',
  is_set: 'پر شده',
  is_empty: 'خالی',
});

/** Fields a workflow may test; the keys match the backend's list. */
export const RULE_FIELD_LABELS: Record<
  RuleEntityType,
  Record<string, string>
> = localized({
  lead: {
    status: 'وضعیت',
    quality: 'کیفیت',
    channel: 'کانال',
    source: 'منبع',
    campaignId: 'شناسه کمپین',
    city: 'شهر',
    topic: 'موضوع',
    readiness: 'آمادگی',
    timeframe: 'زمان خرید',
    budget: 'بودجه',
    autoScore: 'امتیاز خودکار',
    firstResponseAt: 'زمان اولین پاسخ',
    ownerUserId: 'شناسه مسئول',
  },
  deal: {
    status: 'وضعیت',
    pipelineId: 'شناسه قیف',
    stageId: 'شناسه مرحله',
    value: 'مبلغ (ریال)',
    probability: 'احتمال',
    expectedCloseDate: 'تاریخ احتمالی بستن',
    ownerUserId: 'شناسه مسئول',
  },
  contact: {
    lifecycleStage: 'مرحله مشتری',
    city: 'شهر',
    source: 'منبع',
    tags: 'برچسب‌ها',
    hasMarketingConsent: 'رضایت بازاریابی',
    ownerUserId: 'شناسه مسئول',
  },
});

export const WORKFLOW_TEXT = localized({
  TITLE: 'قانون‌های خودکار',
  HINT: 'وقتی رکوردی ساخته شد یا تغییر کرد و شرط‌ها درست بود، کارها انجام می‌شود؛ وگرنه کارهای «در غیر این صورت».',
  LIST: 'قانون‌ها',
  EMPTY: 'هنوز قانونی ساخته نشده است.',
  LOAD_ERROR: 'قانون‌ها دریافت نشد. دوباره تلاش کنید.',
  NEW: 'قانون تازه',
  EDIT: 'ویرایش قانون',
  NAME: 'نام قانون',
  ENTITY: 'وقتی این رکورد',
  EVENT: 'این اتفاق افتاد',
  WATCH_FIELD: 'فقط وقتی این فیلد تغییر کرد',
  ANY_FIELD: 'هر فیلدی',
  DELAY: 'تأخیر اجرا (دقیقه)',
  IS_ACTIVE: 'فعال',
  CONDITIONS: 'شرط‌ها',
  NO_CONDITIONS: 'بدون شرط، همیشه اجرا می‌شود.',
  FIELD: 'فیلد',
  OPERATOR: 'مقایسه',
  VALUE: 'مقدار',
  ADD_CONDITION: 'افزودن شرط',
  REMOVE_CONDITION: 'حذف شرط',
  THEN: 'اگر شرط‌ها برقرار بود',
  ELSE: 'در غیر این صورت',
  SAVE: 'ذخیره قانون',
  INACTIVE: 'غیرفعال',
  TEST: 'آزمایش',
  TEST_TITLE: 'آزمایش قانون روی یک رکورد',
  TEST_HINT:
    'شناسه رکورد را وارد کنید. چیزی تغییر نمی‌کند؛ فقط نتیجه شرط‌ها نشان داده می‌شود.',
  RECORD_ID: 'شناسه رکورد',
  RUN_TEST: 'اجرای آزمایشی',
  PASSED: 'شرط‌ها برقرار است؛ این کارها انجام می‌شود:',
  FAILED: 'شرط‌ها برقرار نیست؛ این کارها انجام می‌شود:',
  NOTHING: 'هیچ کاری انجام نمی‌شود.',
  ACTUAL: (actual: string) => `مقدار فعلی: ${actual}`,
  SUMMARY: (entity: string, event: string, actions: number, runs: number) =>
    `${entity} ${event} · ${n(actions)} کار · ${n(runs)} بار اجرا شده`,
  DELETE_CONFIRM: (name: string) => `قانون «${name}» حذف شود؟`,
} as const);

export const SEQUENCE_TEXT = localized({
  TITLE: 'توالی‌های پیگیری',
  HINT: 'چند قدم پیگیری با فاصله زمانی. اگر مخاطب پاسخ دهد، توالی می‌تواند خودکار متوقف شود.',
  LIST: 'توالی‌ها',
  EMPTY: 'هنوز توالی ساخته نشده است.',
  LOAD_ERROR: 'توالی‌ها دریافت نشد. دوباره تلاش کنید.',
  NEW: 'توالی تازه',
  EDIT: 'ویرایش توالی',
  NAME: 'نام توالی',
  STOP_ON_REPLY: 'با پاسخ مخاطب متوقف شود',
  IS_ACTIVE: 'فعال',
  STEPS: 'قدم‌ها',
  SAVE: 'ذخیره توالی',
  INACTIVE: 'غیرفعال',
  PEOPLE: 'افراد',
  SUMMARY: (steps: number, active: number, done: number, stopped: number) =>
    `${n(steps)} قدم · ${n(active)} در جریان · ${n(done)} تمام شده · ${n(stopped)} متوقف`,
  DELETE_CONFIRM: (name: string) =>
    `توالی «${name}» حذف شود؟ افراد در جریان آن متوقف می‌شوند.`,
  ENROLL_TITLE: (name: string) => `افراد توالی «${name}»`,
  CONTACT: 'مخاطب',
  NO_CONTACT: 'مخاطبی پیدا نشد.',
  ENROLL: 'افزودن به توالی',
  ENROLLED: (added: number, skipped: number) =>
    skipped
      ? `${n(added)} نفر اضافه شد؛ ${n(skipped)} نفر از قبل در توالی بود.`
      : `${n(added)} نفر اضافه شد.`,
  STEP_AT: (step: number, total: number) => `قدم ${n(step)} از ${n(total)}`,
  NEXT_RUN: 'قدم بعدی',
  STATUS: 'وضعیت',
  STOP: 'توقف',
  NO_ENROLLMENTS: 'کسی در این توالی نیست.',
} as const);

export const ENROLLMENT_STATUS_LABELS: Record<EnrollmentStatus, string> =
  localized({
    active: 'در جریان',
    completed: 'تمام شده',
    stopped: 'متوقف',
  });

export const STOP_REASON_LABELS: Record<string, string> = localized({
  replied: 'پاسخ داد',
  manual: 'توقف دستی',
  no_contact: 'مخاطب حذف شد',
  sequence_off: 'توالی خاموش شد',
});

export const SEGMENT_TEXT = localized({
  TITLE: 'گروه‌های هوشمند',
  HINT: 'مخاطبانی که همه شرط‌ها را دارند. اعضا هر بار تازه حساب می‌شوند.',
  LIST: 'گروه‌ها',
  EMPTY: 'هنوز گروهی ساخته نشده است.',
  LOAD_ERROR: 'گروه‌ها دریافت نشد. دوباره تلاش کنید.',
  NEW: 'گروه تازه',
  EDIT: 'ویرایش گروه',
  NAME: 'نام گروه',
  CONDITIONS: 'شرط‌ها',
  FIELD: 'شرط',
  VALUE: 'مقدار',
  ADD_CONDITION: 'افزودن شرط',
  REMOVE_CONDITION: 'حذف شرط',
  PREVIEW: 'پیش‌نمایش اعضا',
  PREVIEW_SIZE: (size: number) => `${n(size)} مخاطب در این گروه است.`,
  SAVE: 'ذخیره گروه',
  SIZE: (size: string) => `${size} مخاطب`,
  DELETE_CONFIRM: (name: string) =>
    `گروه «${name}» حذف شود؟ پیامک‌های زمان‌بندی‌شده برای آن لغو نمی‌شوند.`,
} as const);

export const SEGMENT_FIELD_LABELS: Record<SegmentField, string> = localized({
  city: 'شهر',
  lifecycle_stage: 'مرحله مشتری',
  source: 'منبع',
  tag: 'برچسب',
  owner: 'مسئول',
  no_purchase_days: 'خرید نکرده در این چند روز',
  created_within_days: 'ساخته شده در این چند روز',
});

export const LIFECYCLE_LABELS: Record<string, string> = localized({
  lead: 'سرنخ',
  prospect: 'مشتری بالقوه',
  customer: 'مشتری',
  inactive: 'غیرفعال',
});

export const MESSAGE_TEXT = localized({
  TITLE: 'پیامک کمپین',
  HINT: 'برای یک گروه هوشمند پیامک زمان‌بندی کنید. با نسخه دوم، بخشی از گروه متن دیگری می‌گیرد (آزمون A/B).',
  LIST: 'پیامک‌های زمان‌بندی‌شده',
  EMPTY: 'هنوز پیامکی زمان‌بندی نشده است.',
  LOAD_ERROR: 'پیامک‌ها دریافت نشد. دوباره تلاش کنید.',
  NEW: 'زمان‌بندی پیامک',
  NAME: 'عنوان',
  CAMPAIGN: 'کمپین',
  NO_CAMPAIGN: 'بدون کمپین',
  SEGMENT: 'گروه گیرندگان',
  TEMPLATE: 'قالب پیامک',
  VARIANT: 'قالب نسخه دوم (اختیاری)',
  NO_VARIANT: 'بدون آزمون A/B',
  VARIANT_PERCENT: 'سهم نسخه دوم (درصد)',
  VARIANT_HINT: 'حداکثر ۵۰ درصد',
  SCHEDULED_AT: 'زمان ارسال',
  SAVE: 'زمان‌بندی',
  CHOOSE: 'انتخاب کنید',
  WHEN: 'زمان',
  STATUS: 'وضعیت',
  RESULT_A: 'نسخه اول',
  RESULT_B: 'نسخه دوم',
  CANCEL: 'لغو',
  CANCEL_CONFIRM: (name: string) => `ارسال «${name}» لغو شود؟`,
  CONFIRM_TITLE: 'تأیید لغو',
  STATS: (sent: string, total: string, replied: string, converted: string) =>
    `${sent} از ${total} ارسال · ${replied} پاسخ · ${converted} خرید`,
  NO_VALUE: '—',
} as const);

export const MESSAGE_STATUS_LABELS: Record<CampaignMessageStatus, string> =
  localized({
    scheduled: 'در صف',
    sending: 'در حال ارسال',
    sent: 'ارسال شد',
    cancelled: 'لغو شد',
  });
