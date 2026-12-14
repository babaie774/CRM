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

/** What the customer portal may see of a contact's files: published ones only (21.11). */
export interface AttachmentPortalPort {
  listPublished(contactId: string): Promise<PortalFile[]>;
  /** null unless the file is the contact's and published. */
  openPublished(
    id: string,
    contactId: string
  ): Promise<PortalFileDownload | null>;
}

export const ATTACHMENT_PORTAL_PORT = Symbol('ATTACHMENT_PORTAL_PORT');
