/**
 * A contact went to the recycle bin, or came back. Modules whose rows belong
 * to the contact bin them with the same time, and restore only the rows
 * binned at that time, so a note deleted earlier stays deleted (12.12).
 */
export const CONTACT_DELETED_EVENT = 'contact.deleted';
export const CONTACT_RESTORED_EVENT = 'contact.restored';

export interface ContactBinnedEvent {
  tenantId: string;
  contactId: string;
  deletedAt: Date;
}
