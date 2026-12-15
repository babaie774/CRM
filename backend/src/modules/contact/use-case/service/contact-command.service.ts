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
import { EventEmitter2 } from '@nestjs/event-emitter';

import {
  CONTACT_AUDIT_ENTITY,
  CONTACT_DUPLICATE_LIMIT,
  CONTACT_MESSAGES,
} from '../../domain/constant';
import { Contact } from '../../domain/entity';
import { ContactRole, ContactType, LifecycleStage } from '../../domain/enum';
import {
  CONTACT_DELETED_EVENT,
  CONTACT_MERGED_EVENT,
  CONTACT_RESTORED_EVENT,
  ContactBinnedEvent,
  ContactMergedEvent,
} from '../../domain/event';
import {
  CONTACT_RELATION_REPOSITORY_TOKEN,
  CONTACT_REPOSITORY_TOKEN,
  ContactRelationRepositoryPort,
  ContactRepositoryPort,
} from '../../domain/interface';
import { CreateContactRequestDto, SaveContactRequestDto } from '../dto';

const unique = (values: string[]): string[] =>
  Array.from(new Set(values.filter(Boolean)));

@Injectable()
export class ContactCommandService {
  constructor(
    @Inject(CONTACT_REPOSITORY_TOKEN)
    private readonly contacts: ContactRepositoryPort,
    @Inject(CONTACT_RELATION_REPOSITORY_TOKEN)
    private readonly relations: ContactRelationRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly audit: AuditService,
    private readonly context: RequestContextService,
    private readonly events: EventEmitter2
  ) {}

  async create(input: CreateContactRequestDto): Promise<Contact> {
    this.checkOwnerChange(
      input.ownerUserId ?? undefined,
      this.context.getUserId()
    );
    const values = await this.prepare(input);
    if (!input.isDuplicateAllowed) {
      await this.rejectDuplicates(
        values.phones ?? [],
        values.emails ?? [],
        null
      );
    }
    const contact = await this.contacts.create({
      ...values,
      ownerUserId: values.ownerUserId ?? this.context.getUserId(),
    });
    await this.audit.recordEvent({
      entityType: CONTACT_AUDIT_ENTITY,
      entityId: contact.id,
      action: AuditAction.CREATE,
    });
    return contact;
  }

  async update(id: string, input: SaveContactRequestDto): Promise<Contact> {
    const contact = await this.getById(id);
    this.checkOwnerChange(input.ownerUserId, contact.ownerUserId);
    const values = await this.prepare(input);
    const before = { ...contact };
    Object.assign(contact, values);
    const saved = await this.contacts.save(contact);
    await this.audit.recordChanges(CONTACT_AUDIT_ENTITY, before, saved);
    return saved;
  }

  /** Bins the contact with its notes, tasks, files and appointments (12.12). */
  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.contacts.softDelete(id);
    const deletedAt = await this.contacts.deletedAt(id);
    if (deletedAt) await this.announce(CONTACT_DELETED_EVENT, id, deletedAt);
    await this.audit.recordEvent({
      entityType: CONTACT_AUDIT_ENTITY,
      entityId: id,
      action: AuditAction.DELETE,
    });
  }

  async restore(id: string): Promise<void> {
    const deletedAt = await this.contacts.deletedAt(id);
    if (!deletedAt) throw AppException.notFound(CONTACT_MESSAGES.NOT_FOUND);
    await this.contacts.restore(id);
    await this.announce(CONTACT_RESTORED_EVENT, id, deletedAt);
    await this.audit.recordEvent({
      entityType: CONTACT_AUDIT_ENTITY,
      entityId: id,
      action: AuditAction.RESTORE,
    });
  }

  /** Moves everything of source into target, then deletes source (01.09). */
  async merge(targetId: string, sourceId: string): Promise<Contact> {
    if (targetId === sourceId) {
      throw AppException.badRequest(CONTACT_MESSAGES.CANNOT_MERGE_SELF);
    }
    const [target, source] = await Promise.all([
      this.getById(targetId),
      this.getById(sourceId),
    ]);
    const before = { ...target };
    target.phones = unique([...target.phones, ...source.phones]);
    target.emails = unique([...target.emails, ...source.emails]);
    target.tags = unique([...target.tags, ...source.tags]);
    target.primaryPhone = target.phones[0] ?? null;
    target.organizationId ??= source.organizationId;
    target.jobTitle ??= source.jobTitle;
    target.city ??= source.city;
    target.address ??= source.address;
    target.nationalId ??= source.nationalId;
    target.birthDate ??= source.birthDate;
    target.source ??= source.source;
    target.description =
      [target.description, source.description].filter(Boolean).join('\n\n') ||
      null;
    const saved = await this.contacts.save(target);
    source.mergedIntoId = target.id;
    await this.contacts.save(source);
    await this.contacts.softDelete(source.id);
    await this.relations.moveContact(source.id, target.id);
    if (
      source.type === ContactType.ORGANIZATION &&
      target.type === ContactType.ORGANIZATION
    ) {
      await this.contacts.movePeople(source.id, target.id);
    }
    const event: ContactMergedEvent = {
      tenantId: this.context.getTenantId(),
      sourceId,
      targetId,
    };
    await this.events.emitAsync(CONTACT_MERGED_EVENT, event);
    await this.audit.recordChanges(CONTACT_AUDIT_ENTITY, before, saved);
    await this.audit.recordEvent({
      entityType: CONTACT_AUDIT_ENTITY,
      entityId: sourceId,
      action: AuditAction.MERGE,
    });
    return saved;
  }

  async getById(id: string): Promise<Contact> {
    const contact = await this.contacts.findById(id);
    if (!contact) {
      throw AppException.notFound(CONTACT_MESSAGES.NOT_FOUND);
    }
    return contact;
  }

  async rejectDuplicates(
    phones: string[],
    emails: string[],
    excludeId: string | null
  ): Promise<void> {
    const duplicates = await this.contacts.findDuplicates(
      phones,
      emails,
      excludeId,
      CONTACT_DUPLICATE_LIMIT
    );
    if (duplicates.length) {
      throw AppException.conflict(CONTACT_MESSAGES.DUPLICATE_FOUND);
    }
  }

  private async prepare(
    input: SaveContactRequestDto
  ): Promise<Partial<Contact>> {
    await this.checkReferences(input);
    return {
      ...this.toValues(input),
      ...(input.ownerUserId !== undefined
        ? { ownerUserId: input.ownerUserId }
        : {}),
    };
  }

  /** Handing a contact to someone else needs a manager (12.06). */
  private checkOwnerChange(
    requested: string | null | undefined,
    current: string | null
  ): void {
    if (requested === undefined || requested === current) return;
    if (!TENANT_WIDE_ROLES.includes(this.context.getActor().role)) {
      throw AppException.forbidden(CONTACT_MESSAGES.ONLY_MANAGERS_TRANSFER);
    }
  }

  private async checkReferences(input: SaveContactRequestDto): Promise<void> {
    if (input.organizationId) {
      const organization = await this.contacts.findById(input.organizationId);
      if (organization?.type !== ContactType.ORGANIZATION) {
        throw AppException.badRequest(CONTACT_MESSAGES.ORGANIZATION_INVALID);
      }
    }
    if (
      input.ownerUserId &&
      !(await this.users.isActiveMember(input.ownerUserId))
    ) {
      throw AppException.badRequest(CONTACT_MESSAGES.OWNER_INVALID);
    }
  }

  private toValues(input: SaveContactRequestDto): Partial<Contact> {
    const phones = unique((input.phones ?? []).map(normalizePhone));
    return {
      type: input.type,
      name: input.name.trim(),
      organizationId:
        input.type === ContactType.PERSON
          ? (input.organizationId ?? null)
          : null,
      jobTitle: input.jobTitle ?? null,
      phones,
      emails: unique((input.emails ?? []).map(normalizeEmail)),
      primaryPhone: phones[0] ?? null,
      ...this.toDetails(input),
    };
  }

  private toDetails(input: SaveContactRequestDto): Partial<Contact> {
    return {
      city: input.city ?? null,
      address: input.address ?? null,
      nationalId: input.nationalId ?? null,
      birthDate: input.birthDate ?? null,
      source: input.source ?? null,
      lifecycleStage: input.lifecycleStage ?? LifecycleStage.LEAD,
      tags: unique((input.tags ?? []).map(tag => tag.trim())),
      roles: input.roles?.length
        ? (unique(input.roles) as ContactRole[])
        : [ContactRole.CUSTOMER],
      messengers: (input.messengers ?? []).map(item => ({
        app: item.app,
        handle: item.handle.trim(),
      })),
      description: input.description ?? null,
      hasMarketingConsent: input.hasMarketingConsent ?? false,
      isDoNotContact: input.isDoNotContact ?? false,
    };
  }

  private async announce(
    event: string,
    contactId: string,
    deletedAt: Date
  ): Promise<void> {
    await this.events.emitAsync(event, {
      tenantId: this.context.getTenantId(),
      contactId,
      deletedAt,
    } satisfies ContactBinnedEvent);
  }
}
