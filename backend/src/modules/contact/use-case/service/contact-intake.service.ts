import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { normalizeEmail, normalizePhone } from '@modules/base/core/domain/util';

import { Inject, Injectable } from '@nestjs/common';

import { CONTACT_AUDIT_ENTITY } from '../../domain/constant';
import { ContactType, LifecycleStage } from '../../domain/enum';
import {
  CONTACT_REPOSITORY_TOKEN,
  ContactRepositoryPort,
} from '../../domain/interface';
import {
  ContactIntakeInput,
  ContactIntakePort,
  ContactIntakeResult,
} from '../port';

@Injectable()
export class ContactIntakeService implements ContactIntakePort {
  constructor(
    @Inject(CONTACT_REPOSITORY_TOKEN)
    private readonly contacts: ContactRepositoryPort,
    private readonly audit: AuditService
  ) {}

  async findOrCreate(input: ContactIntakeInput): Promise<ContactIntakeResult> {
    const phone = normalizePhone(input.phone);
    const existing = await this.contacts.findByPhoneTenantWide(phone);
    if (existing) {
      return {
        id: existing.id,
        name: existing.name,
        isNew: false,
        isDoNotContact: existing.isDoNotContact,
      };
    }
    const email = input.email ? normalizeEmail(input.email) : null;
    const contact = await this.contacts.create({
      type: ContactType.PERSON,
      name: input.name.trim(),
      phones: [phone],
      emails: email ? [email] : [],
      city: input.city?.trim() || null,
      source: input.source?.trim() || null,
      lifecycleStage: LifecycleStage.LEAD,
      ownerUserId: null,
    });
    await this.audit.recordEvent({
      entityType: CONTACT_AUDIT_ENTITY,
      entityId: contact.id,
      action: AuditAction.CREATE,
    });
    return {
      id: contact.id,
      name: contact.name,
      isNew: true,
      isDoNotContact: false,
    };
  }

  assignOwnerIfEmpty(contactId: string, userId: string): Promise<void> {
    return this.contacts.setOwnerIfEmpty(contactId, userId);
  }

  async markDoNotContact(phone: string): Promise<void> {
    await this.contacts.markDoNotContactByPhone(normalizePhone(phone));
  }
}
