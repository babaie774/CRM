import { PackageKey } from '@modules/base/auth/domain/enum';

/** First path part of an API call -> the panel section it belongs to (29.05). */
export const USAGE_SECTIONS_BY_PACKAGE: Record<PackageKey, readonly string[]> =
  {
    [PackageKey.CORE]: [
      'contacts',
      'leads',
      'tasks',
      'appointments',
      'tickets',
      'invoices',
      'orders',
      'messages',
      'calls',
      'inbox',
      'reports',
      'cheques',
    ],
    [PackageKey.MARKETING]: ['deals', 'campaigns', 'call-bank', 'ai'],
    [PackageKey.EDUCATION]: ['education'],
    [PackageKey.CLINIC]: ['clinic'],
  };

/** Calls that say nothing about the use of the product. */
export const USAGE_IGNORED_SECTIONS: readonly string[] = [
  'auth',
  'public',
  'localization',
  'installation',
  'support-chat',
  'vendor',
  'health',
  'notifications',
  'search',
];

export const USAGE_FLUSH_MS = 60_000;
export const USAGE_WEEKS = 8;
export const USAGE_SECTION_DAYS = 30;
export const WEEK_DAYS = 7;
/** Weekly active users below this share of last week's count raise a follow-up. */
export const USAGE_DROP_RATIO = 0.5;
/** A drop counts only from this many weekly users. */
export const USAGE_DROP_MIN_USERS = 2;
export const INACTIVE_DAYS = 14;
export const PERCENT = 100;

/** Points of the health score (sum 100). */
export const HEALTH_POINTS = {
  activeShare: 40,
  trend: 30,
  breadth: 20,
  setup: 10,
} as const;
