export interface ContactIntakeInput {
  name: string;
  /** Normalised by the contact module; required to match an existing contact. */
  phone: string;
  email?: string | null;
  city?: string | null;
  source?: string | null;
}

export interface ContactIntakeResult {
  id: string;
  name: string;
  /** False when the phone already belonged to a contact (02.10). */
  isNew: boolean;
  isDoNotContact: boolean;
}

/**
 * New inquiries (manual leads, web forms, API) land on one contact per phone
 * across the whole tenant, whoever owns it (02.10, 01.08).
 */
export interface ContactIntakePort {
  findOrCreate(input: ContactIntakeInput): Promise<ContactIntakeResult>;
  /** The lead's expert becomes the contact's owner when it has none, so they can see it. */
  assignOwnerIfEmpty(contactId: string, userId: string): Promise<void>;
  /** A permanent no from the call bank stops automated messages too (27.10). */
  markDoNotContact(phone: string): Promise<void>;
}

export const CONTACT_INTAKE_PORT = Symbol('CONTACT_INTAKE_PORT');
