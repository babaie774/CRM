export const NOTIFICATION_TITLE_MAX_LENGTH = 160;
export const NOTIFICATION_BODY_MAX_LENGTH = 500;

/**
 * Kinds a user can mute (15.06), read from the first part of the link. The
 * essential ones (task and appointment reminders, account notices) always arrive.
 */
export enum NotificationCategory {
  TASKS = 'tasks',
  APPOINTMENTS = 'appointments',
  TICKETS = 'tickets',
  INVOICES = 'invoices',
  CHEQUES = 'cheques',
  DEALS = 'pipeline',
  LEADS = 'leads',
  CALLS = 'calls',
  CONTACTS = 'contacts',
  DOCUMENTS = 'documents',
  ORDERS = 'orders',
  SERVICES = 'services',
  UPSELL = 'upsell',
  CLINIC = 'clinic',
  REPORTS = 'reports',
  SETTINGS = 'settings',
  OTHER = 'other',
}

export const ESSENTIAL_NOTIFICATION_CATEGORIES: readonly NotificationCategory[] =
  [
    NotificationCategory.TASKS,
    NotificationCategory.APPOINTMENTS,
    NotificationCategory.SETTINGS,
  ];

const KNOWN_CATEGORIES = new Set<string>(Object.values(NotificationCategory));
const LINK_SEGMENT = /^\/([a-z-]+)/;

export const categoryOfLink = (link?: string | null): NotificationCategory => {
  const segment = LINK_SEGMENT.exec(link ?? '')?.[1] ?? '';
  return KNOWN_CATEGORIES.has(segment)
    ? (segment as NotificationCategory)
    : NotificationCategory.OTHER;
};
