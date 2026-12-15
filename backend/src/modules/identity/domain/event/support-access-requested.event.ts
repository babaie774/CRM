export const SUPPORT_ACCESS_REQUESTED_EVENT = 'support_access.requested';

/** A staff member asked to enter a tenant; its owners are told (29.06). */
export interface SupportAccessRequestedEvent {
  tenantId: string;
  supportAccessId: string;
  staffName: string;
  reason: string;
}
