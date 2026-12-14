/**
 * Emitted after an activity is saved. Modules that track "last action" on
 * their own records (deals) listen for the related id.
 */
export const ACTIVITY_LOGGED_EVENT = 'activity.logged';

export interface ActivityLoggedEvent {
  tenantId: string;
  relatedType: string | null;
  relatedId: string | null;
  occurredAt: Date;
}
