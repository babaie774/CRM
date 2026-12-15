import { randomUUID } from 'node:crypto';

import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import {
  ATTACHMENT_ALLOWED_TYPES,
  ATTACHMENT_CONTACT_RECORD,
  ATTACHMENT_LIST_MAX_ROWS,
  ATTACHMENT_MAX_BYTES,
  ATTACHMENT_MESSAGES,
  ATTACHMENT_NAME_MAX_LENGTH,
} from '../../domain/constant';
import { Attachment } from '../../domain/entity';
import { AttachmentVisibility } from '../../domain/enum';
import {
  ATTACHMENT_REPOSITORY_TOKEN,
  AttachmentRepositoryPort,
  FILE_STORAGE_TOKEN,
  FileStoragePort,
} from '../../domain/interface';
import { toSafeFileName } from '../../domain/util';
import {
  AttachmentPortalPort,
  CustomerFileInput,
  PortalFile,
  PortalFileDownload,
} from '../port';

import { AttachmentService } from './attachment.service';

const toPortalFile = (row: Attachment): PortalFile => ({
  id: row.id,
  fileName: row.fileName,
  mimeType: row.mimeType,
  sizeBytes: row.sizeBytes,
  createdAt: row.createdAt,
});

/** Published files of a contact, for its customer portal (21.06 core part, 21.11). */
@Injectable()
export class AttachmentPortalService implements AttachmentPortalPort {
  constructor(
    @Inject(ATTACHMENT_REPOSITORY_TOKEN)
    private readonly attachments: AttachmentRepositoryPort,
    @Inject(FILE_STORAGE_TOKEN) private readonly storage: FileStoragePort,
    private readonly staffFiles: AttachmentService,
    private readonly context: RequestContextService
  ) {}

  async listPublished(contactId: string): Promise<PortalFile[]> {
    const rows = await this.attachments.findPublished(
      ATTACHMENT_CONTACT_RECORD,
      contactId,
      ATTACHMENT_LIST_MAX_ROWS
    );
    return rows.map(toPortalFile);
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

  /** Runs inside the customer's tenant; the file is seen by the team only. */
  async storeFromCustomer(input: CustomerFileInput): Promise<PortalFile> {
    if (!ATTACHMENT_ALLOWED_TYPES.includes(input.mimeType)) {
      throw AppException.badRequest(ATTACHMENT_MESSAGES.TYPE_NOT_ALLOWED);
    }
    if (input.content.length > ATTACHMENT_MAX_BYTES) {
      throw AppException.badRequest(ATTACHMENT_MESSAGES.FILE_TOO_LARGE);
    }
    await this.staffFiles.ensureStorageRoom(input.content.length);
    const storageKey = `${this.context.getTenantId()}/${randomUUID()}`;
    await this.storage.write(storageKey, input.content);
    const row = await this.attachments.create({
      relatedType: input.relatedType,
      relatedId: input.relatedId,
      fileName: toSafeFileName(input.fileName, ATTACHMENT_NAME_MAX_LENGTH),
      mimeType: input.mimeType,
      sizeBytes: input.content.length,
      storageKey,
      visibility: AttachmentVisibility.TEAM,
      uploadedByUserId: null,
      uploadedByContactId: input.contactId,
    });
    return toPortalFile(row);
  }
}
