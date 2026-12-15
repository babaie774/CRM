import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import {
  CSV_BOM,
  csvCell,
  normalizeEmail,
  normalizePhone,
} from '@modules/base/core/domain/util';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  CONTACT_AUDIT_ENTITY,
  CONTACT_DUPLICATE_LIMIT,
  CONTACT_EXPORT_HEADERS,
  CONTACT_EXPORT_MAX_ROWS,
  CONTACT_TAG_LIST_LIMIT,
} from '../../domain/constant';
import { Contact } from '../../domain/entity';
import { ContactType } from '../../domain/enum';
import {
  CONTACT_REPOSITORY_TOKEN,
  ContactListFilter,
  ContactRepositoryPort,
} from '../../domain/interface';
import { ContactDuplicateQueryRequestDto, ContactResponseDto } from '../dto';
import {
  ContactBillingInfo,
  ContactMessagingInfo,
  ContactPhoneMatch,
  ContactReferencePort,
} from '../port';

const LIST_SEPARATOR = ' | ';

@Injectable()
export class ContactQueryService implements ContactReferencePort {
  constructor(
    @Inject(CONTACT_REPOSITORY_TOKEN)
    private readonly contacts: ContactRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly audit: AuditService
  ) {}

  async findPage(
    filter: ContactListFilter,
    page: PageRequest
  ): Promise<Page<ContactResponseDto>> {
    const result = await this.contacts.findPage(filter, page);
    return { ...result, items: await this.toResponses(result.items) };
  }

  async findOne(contact: Contact): Promise<ContactResponseDto> {
    const [response] = await this.toResponses([contact]);
    return response;
  }

  async findDuplicates(
    query: ContactDuplicateQueryRequestDto
  ): Promise<ContactResponseDto[]> {
    const phones = query.phone ? [normalizePhone(query.phone)] : [];
    const emails = query.email ? [normalizeEmail(query.email)] : [];
    const found = await this.contacts.findDuplicates(
      phones,
      emails,
      query.excludeId ?? null,
      CONTACT_DUPLICATE_LIMIT
    );
    return this.toResponses(found);
  }

  findTags(): Promise<string[]> {
    return this.contacts.findDistinctTags(CONTACT_TAG_LIST_LIMIT);
  }

  async findDeletedPage(page: PageRequest): Promise<Page<ContactResponseDto>> {
    const result = await this.contacts.findDeletedPage(page);
    return { ...result, items: await this.toResponses(result.items) };
  }

  /** CSV with a BOM, so Excel opens Persian text correctly (01.13, 12.07: every export is logged). */
  async exportCsv(filter: ContactListFilter): Promise<string> {
    const contacts = await this.contacts.findForExport(
      filter,
      CONTACT_EXPORT_MAX_ROWS
    );
    await this.audit.recordEvent({
      entityType: CONTACT_AUDIT_ENTITY,
      entityId: null,
      action: AuditAction.EXPORT,
    });
    const lines = contacts.map(contact =>
      [
        contact.name,
        contact.type,
        contact.phones.join(LIST_SEPARATOR),
        contact.emails.join(LIST_SEPARATOR),
        contact.city,
        contact.lifecycleStage,
        contact.tags.join(LIST_SEPARATOR),
        contact.source,
        contact.createdAt.toISOString().slice(0, 10),
      ]
        .map(csvCell)
        .join(',')
    );
    return CSV_BOM + [CONTACT_EXPORT_HEADERS.join(','), ...lines].join('\n');
  }

  async findNames(ids: string[]): Promise<Map<string, string>> {
    const contacts = await this.contacts.findByIds(
      Array.from(new Set(ids.filter(Boolean)))
    );
    return new Map(contacts.map(contact => [contact.id, contact.name]));
  }

  async exists(id: string): Promise<boolean> {
    return (await this.contacts.findById(id)) !== null;
  }

  touchActivity(id: string, at: Date): Promise<void> {
    return this.contacts.touchActivity(id, at);
  }

  async findMessagingInfo(id: string): Promise<ContactMessagingInfo | null> {
    const contact = await this.contacts.findById(id);
    if (!contact) return null;
    return {
      id: contact.id,
      name: contact.name,
      phone: contact.phones[0] ?? null,
      isDoNotContact: contact.isDoNotContact,
    };
  }

  async findBillingInfo(id: string): Promise<ContactBillingInfo | null> {
    const contact = await this.contacts.findById(id);
    if (!contact) return null;
    return {
      id: contact.id,
      name: contact.name,
      isOrganization: contact.type === ContactType.ORGANIZATION,
      nationalId: contact.nationalId,
      phone: contact.phones[0] ?? null,
      city: contact.city,
      address: contact.address,
      tags: contact.tags,
    };
  }

  async findByPhone(phone: string): Promise<ContactPhoneMatch | null> {
    const contact = await this.contacts.findByPhoneTenantWide(phone);
    return contact
      ? { id: contact.id, name: contact.name, ownerUserId: contact.ownerUserId }
      : null;
  }

  private async toResponses(
    contacts: Contact[]
  ): Promise<ContactResponseDto[]> {
    const ownerIds = contacts.map(contact => contact.ownerUserId ?? '');
    const organizationIds = contacts.map(
      contact => contact.organizationId ?? ''
    );
    const [owners, organizations] = await Promise.all([
      this.users.findNames(ownerIds),
      this.findNames(organizationIds),
    ]);
    return contacts.map(contact =>
      ContactResponseDto.fromEntity(contact, {
        ownerName: contact.ownerUserId ? owners.get(contact.ownerUserId) : null,
        organizationName: contact.organizationId
          ? organizations.get(contact.organizationId)
          : null,
      })
    );
  }
}
