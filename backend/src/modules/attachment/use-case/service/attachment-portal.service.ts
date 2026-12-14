import { Inject, Injectable } from '@nestjs/common';

import {
  ATTACHMENT_CONTACT_RECORD,
  ATTACHMENT_LIST_MAX_ROWS,
} from '../../domain/constant';
import {
  ATTACHMENT_REPOSITORY_TOKEN,
  AttachmentRepositoryPort,
  FILE_STORAGE_TOKEN,
  FileStoragePort,
} from '../../domain/interface';
import { AttachmentPortalPort, PortalFile, PortalFileDownload } from '../port';

/** Published files of a contact, for its customer portal (21.06 core part, 21.11). */
@Injectable()
export class AttachmentPortalService implements AttachmentPortalPort {
  constructor(
    @Inject(ATTACHMENT_REPOSITORY_TOKEN)
    private readonly attachments: AttachmentRepositoryPort,
    @Inject(FILE_STORAGE_TOKEN) private readonly storage: FileStoragePort
  ) {}

  async listPublished(contactId: string): Promise<PortalFile[]> {
    const rows = await this.attachments.findPublished(
      ATTACHMENT_CONTACT_RECORD,
      contactId,
      ATTACHMENT_LIST_MAX_ROWS
    );
    return rows.map(row => ({
      id: row.id,
      fileName: row.fileName,
      mimeType: row.mimeType,
      sizeBytes: row.sizeBytes,
      createdAt: row.createdAt,
    }));
  }

  async openPublished(
    id: string,
    contactId: string
  ): Promise<PortalFileDownload | null> {
    const row = await this.attachments.findById(id);
    if (
      !row?.isPortalVisible ||
      row.relatedType !== ATTACHMENT_CONTACT_RECORD ||
      row.relatedId !== contactId
    ) {
      return null;
    }
    return {
      fileName: row.fileName,
      mimeType: row.mimeType,
      stream: this.storage.read(row.storageKey),
    };
  }
}
