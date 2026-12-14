import { randomUUID } from 'node:crypto';

import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  ATTACHMENT_ALLOWED_TYPES,
  ATTACHMENT_AUDIT_ENTITY,
  BYTES_IN_MEGABYTE,
  ATTACHMENT_CONTACT_RECORD,
  ATTACHMENT_LIST_MAX_ROWS,
  ATTACHMENT_MESSAGES,
  ATTACHMENT_NAME_MAX_LENGTH,
} from '../../domain/constant';
import { Attachment } from '../../domain/entity';
import { AttachmentVisibility } from '../../domain/enum';
import {
  ATTACHMENT_REPOSITORY_TOKEN,
  AttachmentRepositoryPort,
  AttachmentViewer,
  FILE_STORAGE_TOKEN,
  FileStoragePort,
} from '../../domain/interface';
import { canSeeAttachment, toSafeFileName } from '../../domain/util';
import {
  AttachmentDownload,
  AttachmentRecordQueryRequestDto,
  AttachmentResponseDto,
  UploadAttachmentQueryRequestDto,
  UploadedFileInput,
} from '../dto';

/** Files with a visibility limit on any record (15.12). */
@Injectable()
export class AttachmentService {
  constructor(
    @Inject(ATTACHMENT_REPOSITORY_TOKEN)
    private readonly attachments: AttachmentRepositoryPort,
    @Inject(FILE_STORAGE_TOKEN) private readonly storage: FileStoragePort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    private readonly context: RequestContextService,
    private readonly audit: AuditService
  ) {}

  /** The storage limit of the tenant plan (16.12). */
  async ensureStorageRoom(newBytes: number): Promise<void> {
    const tenant = await this.tenants.findAccessById(
      this.context.getTenantId()
    );
    if (!tenant) return;
    const used = await this.attachments.sumStoredBytes();
    if (used + newBytes > tenant.maxStorageMb * BYTES_IN_MEGABYTE) {
      throw AppException.badRequest(ATTACHMENT_MESSAGES.STORAGE_LIMIT_REACHED);
    }
  }

  async findForRecord(
    query: AttachmentRecordQueryRequestDto
  ): Promise<AttachmentResponseDto[]> {
    const rows = await this.attachments.findForRecord(
      query.relatedType,
      query.relatedId,
      this.viewer(),
      ATTACHMENT_LIST_MAX_ROWS
    );
    const names = await this.users.findNames(
      rows.flatMap(row => (row.uploadedByUserId ? [row.uploadedByUserId] : []))
    );
    return rows.map(row =>
      AttachmentResponseDto.fromEntity(
        row,
        (row.uploadedByUserId && names.get(row.uploadedByUserId)) || null
      )
    );
  }

  async upload(
    query: UploadAttachmentQueryRequestDto,
    file: UploadedFileInput
  ): Promise<AttachmentResponseDto> {
    if (!ATTACHMENT_ALLOWED_TYPES.includes(file.mimeType)) {
      throw AppException.badRequest(ATTACHMENT_MESSAGES.TYPE_NOT_ALLOWED);
    }
    if (
      query.relatedType === ATTACHMENT_CONTACT_RECORD &&
      !(await this.contacts.exists(query.relatedId))
    ) {
      throw AppException.notFound(ATTACHMENT_MESSAGES.CONTACT_NOT_FOUND);
    }
    await this.ensureStorageRoom(file.content.length);
    const storageKey = `${this.context.getTenantId()}/${randomUUID()}`;
    await this.storage.write(storageKey, file.content);
    const attachment = await this.attachments.create({
      relatedType: query.relatedType,
      relatedId: query.relatedId,
      fileName: toSafeFileName(file.fileName, ATTACHMENT_NAME_MAX_LENGTH),
      mimeType: file.mimeType,
      sizeBytes: file.content.length,
      storageKey,
      visibility: query.visibility ?? AttachmentVisibility.TEAM,
      uploadedByUserId: this.context.getUserId(),
    });
    await this.audit.recordEvent({
      entityType: ATTACHMENT_AUDIT_ENTITY,
      entityId: attachment.id,
      action: AuditAction.CREATE,
    });
    return this.toResponse(attachment);
  }

  private async toResponse(
    attachment: Attachment
  ): Promise<AttachmentResponseDto> {
    const userId = attachment.uploadedByUserId;
    const names = await this.users.findNames(userId ? [userId] : []);
    return AttachmentResponseDto.fromEntity(
      attachment,
      (userId && names.get(userId)) || null
    );
  }

  async download(id: string): Promise<AttachmentDownload> {
    const attachment = await this.getVisible(id);
    return {
      fileName: attachment.fileName,
      mimeType: attachment.mimeType,
      stream: this.storage.read(attachment.storageKey),
    };
  }

  /** The uploader or an OWNER / MANAGER; the bytes stay until the trash is purged. */
  async remove(id: string): Promise<void> {
    const attachment = await this.getVisible(id);
    const viewer = this.viewer();
    if (attachment.uploadedByUserId !== viewer.userId && !viewer.isManager) {
      throw AppException.forbidden(ATTACHMENT_MESSAGES.NOT_YOURS);
    }
    await this.attachments.softDelete(id);
    await this.audit.recordEvent({
      entityType: ATTACHMENT_AUDIT_ENTITY,
      entityId: id,
      action: AuditAction.DELETE,
    });
  }

  /** Publishes a contact's file to its portal, or takes it back (21.11). */
  async setPortalVisible(
    id: string,
    isPortalVisible: boolean
  ): Promise<AttachmentResponseDto> {
    const attachment = await this.getVisible(id);
    if (
      isPortalVisible &&
      attachment.relatedType !== ATTACHMENT_CONTACT_RECORD
    ) {
      throw AppException.badRequest(ATTACHMENT_MESSAGES.PORTAL_CONTACT_ONLY);
    }
    const before = { ...attachment };
    attachment.isPortalVisible = isPortalVisible;
    const saved = await this.attachments.save(attachment);
    await this.audit.recordChanges(ATTACHMENT_AUDIT_ENTITY, before, saved);
    return this.toResponse(saved);
  }

  private async getVisible(id: string): Promise<Attachment> {
    const attachment = await this.attachments.findById(id);
    if (!attachment || !canSeeAttachment(attachment, this.viewer())) {
      throw AppException.notFound(ATTACHMENT_MESSAGES.NOT_FOUND);
    }
    return attachment;
  }

  private viewer(): AttachmentViewer {
    const actor = this.context.getActor();
    return {
      userId: actor.userId,
      isManager: TENANT_WIDE_ROLES.includes(actor.role),
    };
  }
}
