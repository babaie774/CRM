export interface ContactMessagingInfo {
  id: string;
  name: string;
  phone: string | null;
  /** The customer asked not to be contacted (01.14); bulk sends skip them. */
  isDoNotContact: boolean;
}

/** What an official invoice needs about the buyer (18.15, 18.18). */
export interface ContactBillingInfo {
  id: string;
  name: string;
  isOrganization: boolean;
  /** National id of a person, or the national id of a company. */
  nationalId: string | null;
  phone: string | null;
  city: string | null;
  address: string | null;
  /** Customer groups for price lists (09.03). */
  tags: string[];
}

/** A contact found by phone across the tenant (incoming calls, 06.04). */
export interface ContactPhoneMatch {
  id: string;
  name: string;
  ownerUserId: string | null;
}

/** What other modules may ask about contacts (tasks, deals, invoices, activities). */
export interface ContactReferencePort {
  /** Names by id; ids of other tenants are simply missing. */
  findNames(ids: string[]): Promise<Map<string, string>>;
  exists(id: string): Promise<boolean>;
  touchActivity(id: string, at: Date): Promise<void>;
  /** Name and first phone, for sending a message; null when not visible. */
  findMessagingInfo(id: string): Promise<ContactMessagingInfo | null>;
  /** The oldest contact with this normalised phone, whoever owns it. */
  findBillingInfo(id: string): Promise<ContactBillingInfo | null>;
  findByPhone(phone: string): Promise<ContactPhoneMatch | null>;
}

export const CONTACT_REFERENCE_PORT = Symbol('CONTACT_REFERENCE_PORT');
