import { Readable } from 'node:stream';

import { Attachment } from '../entity';

export interface AttachmentViewer {
  userId: string;
  isManager: boolean;
}

export interface AttachmentRepositoryPort {
  /** Files of one record that this viewer may see, newest first. */
  findForRecord(
    relatedType: string,
    relatedId: string,
    viewer: AttachmentViewer,
    limit: number
  ): Promise<Attachment[]>;
  findById(id: string): Promise<Attachment | null>;
  /** Files of one record published to the portal, newest first (21.11). */
  findPublished(
    relatedType: string,
    relatedId: string,
    limit: number
  ): Promise<Attachment[]>;
  save(attachment: Attachment): Promise<Attachment>;
  create(values: Partial<Attachment>): Promise<Attachment>;
  softDelete(id: string): Promise<void>;
  moveRecord(relatedType: string, fromId: string, toId: string): Promise<void>;
  /** Bytes of every stored file of the tenant, trash included (16.12). */
  sumStoredBytes(): Promise<number>;
}

export const ATTACHMENT_REPOSITORY_TOKEN = Symbol(
  'ATTACHMENT_REPOSITORY_TOKEN'
);

/** Where file bytes live; local disk now, object storage later. */
export interface FileStoragePort {
  write(key: string, content: Buffer): Promise<void>;
  read(key: string): Readable;
  /** Missing files are ignored. */
  remove(key: string): Promise<void>;
}

export const FILE_STORAGE_TOKEN = Symbol('FILE_STORAGE_TOKEN');
