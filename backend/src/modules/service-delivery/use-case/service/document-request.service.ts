import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';

import { Inject, Injectable } from '@nestjs/common';

import {
  SERVICE_DELIVERY_MESSAGES as M,
  SD_AUDIT_DOCUMENT,
} from '../../domain/constant';
import { DocumentItem, DocumentRequest } from '../../domain/entity';
import { DocumentItemStatus } from '../../domain/enum';
import {
  SD_STORE_PORT,
  ServiceDeliveryStorePort,
} from '../../domain/interface';
import { documentStatus, itemKey } from '../../domain/util';
import {
  CreateDocumentRequestDto,
  DocumentQueryRequestDto,
  DocumentResponseDto,
  ReviewItemRequestDto,
} from '../dto';

import { StaffAccessService } from './staff-access.service';

/** Papers and answers the customer must send, reviewed item by item (25.29). */
@Injectable()
export class DocumentRequestService {
  constructor(
    @Inject(SD_STORE_PORT) private readonly store: ServiceDeliveryStorePort,
    private readonly access: StaffAccessService,
    private readonly audit: AuditService
  ) {}

  async list(
    query: DocumentQueryRequestDto
  ): Promise<Page<DocumentResponseDto>> {
    const page = await this.store.of(DocumentRequest).findPage(
      {
        ...(this.access.isManager()
          ? {}
          : { ownerUserId: this.access.userId() }),
        ...(query.contactId ? { contactId: query.contactId } : {}),
        ...(query.status ? { status: query.status } : {}),
      },
      query.toPageRequest()
    );
    return { ...page, items: await this.toResponses(page.items) };
  }

  async get(id: string): Promise<DocumentResponseDto> {
    const [response] = await this.toResponses([await this.findVisible(id)]);
    return response;
  }

  async findVisible(id: string): Promise<DocumentRequest> {
    const row = await this.store.of(DocumentRequest).findById(id);
    if (!row || !this.access.canEdit(row.ownerUserId)) {
      throw AppException.notFound(M.DOCUMENT_NOT_FOUND);
    }
    return row;
  }

  async create(input: CreateDocumentRequestDto): Promise<DocumentResponseDto> {
    await this.access.ensureContact(input.contactId);
    const ownerUserId = await this.access.ownerFor(input.ownerUserId);
    const items: DocumentItem[] = input.items.map((item, index) => ({
      key: itemKey(index),
      label: item.label.trim(),
      kind: item.kind,
      isRequired: item.isRequired,
      status: DocumentItemStatus.MISSING,
      textValue: null,
      attachmentId: null,
      fileName: null,
      reviewNote: null,
      sentAt: null,
    }));
    const row = await this.store.of(DocumentRequest).create({
      title: input.title.trim(),
      contactId: input.contactId,
      ownerUserId,
      dueAt: input.dueAt ? new Date(input.dueAt) : null,
      note: input.note?.trim() || null,
      items,
      status: documentStatus(items),
    });
    await this.audit.recordEvent({
      entityType: SD_AUDIT_DOCUMENT,
      entityId: row.id,
      action: AuditAction.CREATE,
    });
    return this.get(row.id);
  }

  /** Accept, or reject with a note that tells the customer what to fix. */
  async review(
    id: string,
    key: string,
    input: ReviewItemRequestDto
  ): Promise<DocumentResponseDto> {
    const row = await this.findVisible(id);
    const item = row.items.find(entry => entry.key === key);
    if (!item) throw AppException.notFound(M.ITEM_NOT_FOUND);
    const note = input.note?.trim() || null;
    if (!input.isAccepted && !note) {
      throw AppException.badRequest(M.REJECT_NEEDS_NOTE);
    }
    const before = { items: JSON.stringify(row.items), status: row.status };
    item.status = input.isAccepted
      ? DocumentItemStatus.ACCEPTED
      : DocumentItemStatus.REJECTED;
    item.reviewNote = note;
    row.items = [...row.items];
    row.status = documentStatus(row.items);
    await this.store.of(DocumentRequest).save(row);
    const after = {
      id: row.id,
      items: JSON.stringify(row.items),
      status: row.status,
    };
    await this.audit.recordChanges(SD_AUDIT_DOCUMENT, before, after);
    return this.get(id);
  }

  private async toResponses(
    rows: DocumentRequest[]
  ): Promise<DocumentResponseDto[]> {
    const users = await this.access.userNames(rows.map(row => row.ownerUserId));
    const contacts = await this.access.contactNames(
      rows.map(row => row.contactId)
    );
    return rows.map(row => ({
      id: row.id,
      title: row.title,
      contactId: row.contactId,
      contactName: contacts.get(row.contactId) ?? null,
      ownerUserId: row.ownerUserId,
      ownerName: users.get(row.ownerUserId) ?? null,
      dueAt: row.dueAt,
      status: row.status,
      note: row.note,
      items: row.items,
      createdAt: row.createdAt,
    }));
  }
}
