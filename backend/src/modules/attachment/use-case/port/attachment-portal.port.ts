import { Readable } from 'node:stream';

export interface PortalFile {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: Date;
}

export interface PortalFileDownload {
  fileName: string;
  mimeType: string;
  stream: Readable;
}

export interface CustomerFileInput {
  contactId: string;
  relatedType: string;
  relatedId: string;
  fileName: string;
  mimeType: string;
  content: Buffer;
}

/** What the customer portal may see of a contact's files: published ones only (21.11). */
export interface AttachmentPortalPort {
  listPublished(contactId: string): Promise<PortalFile[]>;
  /** null unless the file is the contact's and published. */
  openPublished(
    id: string,
    contactId: string
  ): Promise<PortalFileDownload | null>;
  /** Stores a file the customer sent from the portal; staff see it on the record (25.29). */
  storeFromCustomer(input: CustomerFileInput): Promise<PortalFile>;
}

export const ATTACHMENT_PORTAL_PORT = Symbol('ATTACHMENT_PORTAL_PORT');
