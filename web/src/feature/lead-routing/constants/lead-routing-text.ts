import { localized } from '@/shared/i18n/localized';
import type {
  RoutingStrategy,
  ScoreField,
  ScoreOperator,
} from '../hooks/types';

export const STRATEGY_LABELS: Record<RoutingStrategy, string> = localized({
  round_robin: 'نوبتی (گردشی)',
  least_loaded: 'کم‌کارترین کارشناس',
});

export const SCORE_FIELD_LABELS: Record<ScoreField, string> = localized({
  source: 'منبع',
  channel: 'روش ثبت',
  campaign: 'کمپین',
  city: 'شهر',
  topic: 'موضوع',
  readiness: 'آمادگی خرید',
  timeframe: 'زمان تصمیم',
  quality: 'کیفیت لید',
  has_need: 'نیاز را نوشته',
  interest_count: 'تعداد محصول مورد علاقه',
  budget: 'بودجه (ریال)',
});

export const SCORE_OPERATOR_LABELS: Record<ScoreOperator, string> = localized({
  equals: 'برابر باشد با',
  at_least: 'دست‌کم',
  is_set: 'پر شده باشد',
});

export const ROUTING_TEXT = localized({
  TITLE: 'تقسیم و امتیاز لیدها',
  HINT: 'لید تازه به‌ترتیب اولویت با قانون‌ها سنجیده می‌شود و اولین قانونی که بخورد، کارشناس را انتخاب می‌کند. اگر هیچ قانونی نخورد، لید در صف بی‌مسئول می‌ماند.',
  LOAD_ERROR: 'دریافت تنظیمات ممکن نشد',
  NEW: 'افزودن',
  EDIT: 'ویرایش',
  DELETE: 'حذف',
  SAVE: 'ذخیره',
  NONE: '—',
  ANY: 'همه',
  ACTIVE: 'فعال',
  INACTIVE: 'غیرفعال',
  JOBS: 'بازگشت و بازفعال‌سازی خودکار',
  RECLAIM: 'بازگشت به صف پس از (ساعت)',
  RECLAIM_HINT:
    'لیدی که کارشناس این مدت جوابش را نداده، دوباره در صف تقسیم می‌رود. خالی یعنی خاموش.',
  REACTIVATE: 'بازفعال‌سازی لید از دست رفته پس از (روز)',
  REACTIVATE_HINT: 'خالی یعنی خاموش.',
  MEMBERS: 'کارشناسان تقسیم',
  MEMBERS_EMPTY: 'هنوز کارشناسی به تقسیم اضافه نشده است',
  MEMBER: 'کارشناس',
  SKILLS: 'تخصص‌ها',
  CITIES: 'شهرها',
  TAGS_HINT: 'با ویرگول جدا کنید. خالی یعنی همه.',
  NONE_MEANS_ALL: 'هیچ‌کدام را نزنید یعنی همه.',
  CAP: 'سقف لید باز',
  CAP_HINT: 'خالی یعنی بدون سقف',
  AVAILABLE: 'در دسترس است و لید می‌گیرد',
  UNAVAILABLE: 'در دسترس نیست',
  OPEN_LEADS: (open: string, cap: string) => `${open} لید باز از سقف ${cap}`,
  OPEN_LEADS_NO_CAP: (open: string) => `${open} لید باز، بدون سقف`,
  REMOVE_MEMBER: (name: string) => `${name} از تقسیم بیرون برود؟`,
  RULES: 'قانون‌های تقسیم',
  RULES_EMPTY: 'هنوز قانونی ساخته نشده است',
  RULE_NAME: 'نام قانون',
  PRIORITY: 'اولویت',
  PRIORITY_HINT: 'عدد کمتر زودتر سنجیده می‌شود',
  SOURCES: 'منبع‌ها',
  CAMPAIGNS: 'کمپین‌ها',
  STRATEGY: 'روش انتخاب',
  RULE_MEMBERS: 'کارشناسان این قانون',
  MEMBERS_REQUIRED: 'دست‌کم یک کارشناس برای این قانون انتخاب کنید',
  RULE_MEMBERS_HINT: 'فقط کارشناسانی که در فهرست تقسیم هستند لید می‌گیرند',
  SKILL_MATCH: 'فقط کارشناسی که موضوع لید در تخصص‌هایش است',
  CITY_MATCH: 'فقط کارشناسی که شهر لید را پوشش می‌دهد',
  RULE_LINE: (priority: string, strategy: string, members: string) =>
    `اولویت ${priority}، ${strategy}، ${members} کارشناس`,
  DELETE_RULE: (name: string) => `قانون «${name}» حذف شود؟`,
  SCORES: 'امتیازدهی خودکار',
  SCORES_HINT:
    'امتیاز هر لید جمع امتیاز قانون‌هایی است که با آن جور است. منفی هم مجاز است.',
  SCORES_EMPTY: 'هنوز قانون امتیازی ساخته نشده است',
  FIELD: 'ویژگی لید',
  OPERATOR: 'شرط',
  VALUE: 'مقدار',
  POINTS: 'امتیاز',
  SCORE_LINE: (field: string, operator: string, value: string) =>
    `${field} ${operator} ${value}`.trim(),
  POINTS_VALUE: (points: string) => `${points} امتیاز`,
  DELETE_SCORE: 'این قانون امتیاز حذف شود؟',
  CONFIRM_TITLE: 'تأیید حذف',
} as const);
