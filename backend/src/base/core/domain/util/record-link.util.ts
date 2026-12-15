/** Panel path of each record type that notes and files can hang on. */
const RECORD_PATHS: Record<string, (id: string) => string> = {
  contact: id => `/contacts/${id}`,
  deal: id => `/deals/${id}`,
  task: id => `/tasks/${id}`,
  invoice: id => `/invoices/${id}`,
  ticket: id => `/tickets/${id}`,
  order: id => `/orders/${id}`,
  appointment: id => `/appointments?id=${id}`,
};

export interface RecordTarget {
  contactId: string | null;
  relatedType: string | null;
  relatedId: string | null;
}

/** Link of the related record, else of the contact, else null. */
export const recordLink = (target: RecordTarget): string | null => {
  const toPath = target.relatedType ? RECORD_PATHS[target.relatedType] : null;
  if (toPath && target.relatedId) return toPath(target.relatedId);
  return target.contactId ? `/contacts/${target.contactId}` : null;
};

export const RECORD_TYPES = Object.keys(RECORD_PATHS);
