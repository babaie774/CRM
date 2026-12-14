export interface PublishedFieldValue {
  key: string;
  label: string;
  type: string;
  value: string | number | boolean | string[] | null;
}

/** A contact's custom values that were published to its portal (21.11). */
export interface CustomFieldPortalPort {
  publishedContactValues(contactId: string): Promise<PublishedFieldValue[]>;
}

export const CUSTOM_FIELD_PORTAL_PORT = Symbol('CUSTOM_FIELD_PORTAL_PORT');
