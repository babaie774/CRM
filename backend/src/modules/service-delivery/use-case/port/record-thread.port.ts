/** Who a record belongs to, so its thread knows who may read and write it. */
export interface ThreadRecordOwner {
  contactId: string;
  /**
   * Staff who work on the record: they are told when the customer writes,
   * and they (and managers) may read and answer.
   */
  staffUserIds: string[];
}

export type ThreadRecordResolver = (
  id: string
) => Promise<ThreadRecordOwner | null>;

/**
 * Add-ons register their record types (for example the study plan) so the
 * customer can talk under that record (25.25).
 */
export interface RecordThreadRegistryPort {
  register(relatedType: string, resolver: ThreadRecordResolver): void;
}

export const RECORD_THREAD_REGISTRY_PORT = Symbol(
  'RECORD_THREAD_REGISTRY_PORT'
);
