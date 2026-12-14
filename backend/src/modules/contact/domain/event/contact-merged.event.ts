/**
 * Emitted after a merge. Modules that point at contacts (tasks, deals,
 * invoices, activities) move their rows from sourceId to targetId.
 */
export const CONTACT_MERGED_EVENT = 'contact.merged';

export interface ContactMergedEvent {
  tenantId: string;
  sourceId: string;
  targetId: string;
}
