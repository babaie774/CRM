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
  create(values: Partial<Attachment>): Promise<Attachment>;
  softDelete(id: string): Promise<void>;
  moveRecord(relatedType: string, fromId: string, toId: string): Promise<void>;
}

export const ATTACHMENT_REPOSITORY_TOKEN = Symbol(
  'ATTACHMENT_REPOSITORY_TOKEN'
);

/** Where file bytes live; local disk now, object storage later. */
export interface FileStoragePort {
  write(key: string, content: Buffer): Promise<void>;
  read(key: string): Readable;
}

export const FILE_STORAGE_TOKEN = Symbol('FILE_STORAGE_TOKEN');
