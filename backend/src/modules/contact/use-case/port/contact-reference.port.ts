export interface ContactMessagingInfo {
  id: string;
  name: string;
  phone: string | null;
  /** The customer asked not to be contacted (01.14); bulk sends skip them. */
  isDoNotContact: boolean;
}

/** What other modules may ask about contacts (tasks, deals, invoices, activities). */
export interface ContactReferencePort {
  /** Names by id; ids of other tenants are simply missing. */
  findNames(ids: string[]): Promise<Map<string, string>>;
  exists(id: string): Promise<boolean>;
  touchActivity(id: string, at: Date): Promise<void>;
  /** Name and first phone, for sending a message; null when not visible. */
  findMessagingInfo(id: string): Promise<ContactMessagingInfo | null>;
}

export const CONTACT_REFERENCE_PORT = Symbol('CONTACT_REFERENCE_PORT');
