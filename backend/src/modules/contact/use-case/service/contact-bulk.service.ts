import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { normalizeEmail, normalizePhone } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  CONTACT_AUDIT_ENTITY,
  CONTACT_DUPLICATE_LIMIT,
  CONTACT_MESSAGES,
} from '../../domain/constant';
import { Contact } from '../../domain/entity';
import {
  ContactBulkAction,
  ContactType,
  LifecycleStage,
} from '../../domain/enum';
import {
  CONTACT_REPOSITORY_TOKEN,
  ContactRepositoryPort,
} from '../../domain/interface';
import {
  ContactBulkRequestDto,
  ContactBulkResultResponseDto,
  ContactImportRequestDto,
  ContactImportResultResponseDto,
} from '../dto';

const TAG_SEPARATOR = ',';

/** Bulk actions and Excel import (01.13, v2 bulk operations). */
@Injectable()
export class ContactBulkService {
  constructor(
    @Inject(CONTACT_REPOSITORY_TOKEN)
    private readonly contacts: ContactRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly audit: AuditService,
    private readonly context: RequestContextService
  ) {}

  async apply(
    input: ContactBulkRequestDto
  ): Promise<ContactBulkResultResponseDto> {
    const contacts = await this.contacts.findByIds(input.ids);
    if (input.action === ContactBulkAction.DELETE) {
      await this.contacts.softDeleteMany(contacts.map(contact => contact.id));
      await this.recordHistory(contacts, AuditAction.DELETE);
      return { affectedCount: contacts.length };
    }
    const value = input.value?.trim();
    if (!value) {
      throw AppException.badRequest(CONTACT_MESSAGES.BULK_VALUE_REQUIRED);
    }
    await this.checkValue(input.action, value);
    contacts.forEach(contact => this.applyOne(contact, input.action, value));
    await this.contacts.saveMany(contacts);
    await this.recordHistory(contacts, AuditAction.UPDATE);
    return { affectedCount: contacts.length };
  }

  /** Every bulk change shows in each contact's history (15.13). */
  private async recordHistory(
    contacts: Contact[],
    action: AuditAction
  ): Promise<void> {
    await Promise.all(
      contacts.map(contact =>
        this.audit.recordEvent({
          entityType: CONTACT_AUDIT_ENTITY,
          entityId: contact.id,
          action,
        })
      )
    );
  }

  async importRows(
    input: ContactImportRequestDto
  ): Promise<ContactImportResultResponseDto> {
    const ownerUserId = this.context.getUserId();
    const skippedRows: number[] = [];
    let createdCount = 0;
    for (const [index, row] of input.rows.entries()) {
      const phones = row.phone ? [normalizePhone(row.phone)] : [];
      const emails = row.email ? [normalizeEmail(row.email)] : [];
      if (!input.isDuplicateAllowed) {
        const duplicates = await this.contacts.findDuplicates(
          phones,
          emails,
          null,
          CONTACT_DUPLICATE_LIMIT
        );
        if (duplicates.length) {
          skippedRows.push(index + 1);
          continue;
        }
      }
      await this.contacts.create({
        type: row.type ?? ContactType.PERSON,
        name: row.name.trim(),
        phones,
        emails,
        primaryPhone: phones[0] ?? null,
        city: row.city ?? null,
        source: row.source ?? null,
        tags: (row.tags ?? '')
          .split(TAG_SEPARATOR)
          .map(tag => tag.trim())
          .filter(Boolean),
        lifecycleStage: LifecycleStage.LEAD,
        ownerUserId,
      });
      createdCount += 1;
    }
    return { createdCount, skippedCount: skippedRows.length, skippedRows };
  }

  private async checkValue(
    action: ContactBulkAction,
    value: string
  ): Promise<void> {
    if (
      action === ContactBulkAction.ASSIGN_OWNER &&
      !TENANT_WIDE_ROLES.includes(this.context.getActor().role)
    ) {
      throw AppException.forbidden(CONTACT_MESSAGES.ONLY_MANAGERS_TRANSFER);
    }
    if (
      action === ContactBulkAction.ASSIGN_OWNER &&
      !(await this.users.isActiveMember(value))
    ) {
      throw AppException.badRequest(CONTACT_MESSAGES.OWNER_INVALID);
    }
    if (
      action === ContactBulkAction.SET_STAGE &&
      !Object.values<string>(LifecycleStage).includes(value)
    ) {
      throw AppException.badRequest(CONTACT_MESSAGES.BULK_VALUE_REQUIRED);
    }
  }

  private applyOne(
    contact: Contact,
    action: ContactBulkAction,
    value: string
  ): void {
    switch (action) {
      case ContactBulkAction.ASSIGN_OWNER:
        contact.ownerUserId = value;
        break;
      case ContactBulkAction.ADD_TAG:
        contact.tags = Array.from(new Set([...contact.tags, value]));
        break;
      case ContactBulkAction.REMOVE_TAG:
        contact.tags = contact.tags.filter(tag => tag !== value);
        break;
      case ContactBulkAction.SET_STAGE:
        contact.lifecycleStage = value as LifecycleStage;
        break;
      default:
        break;
    }
  }
}
