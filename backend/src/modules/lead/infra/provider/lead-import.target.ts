import { PackageKey } from '@modules/base/auth/domain/enum';
import {
  cutTo,
  ImportField,
  ImportFieldKind,
  ImportOptions,
  ImportRow,
  ImportSkipReason,
} from '@modules/base/data-import/domain/interface';
import {
  CONTACT_LINK_FIELDS,
  importField,
} from '@modules/base/data-import/domain/util';
import {
  ImportRegistryService,
  RegisteredImportTarget,
} from '@modules/base/data-import/use-case/service';
import {
  CONTACT_INTAKE_PORT,
  ContactIntakePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { LeadChannel } from '../../domain/enum';
import {
  LEAD_REPOSITORY_TOKEN,
  LeadRepositoryPort,
} from '../../domain/interface';
import { LeadService } from '../../use-case/service';

import { LEAD_IMPORT_ALIASES as ALIASES } from './lead-import-columns-i18n';

const NAME_LENGTH = 160;
const SHORT_LENGTH = 60;
const TOPIC_LENGTH = 160;
const NEED_LENGTH = 1000;

/**
 * Leads from a file (02.02), such as the 1,200 people who signed up for an
 * event: each row becomes a new lead for its contact. A phone that already
 * had a lead is skipped unless duplicates are allowed.
 */
@Injectable()
export class LeadImportTarget extends RegisteredImportTarget {
  readonly key = 'leads';
  readonly packageKey = PackageKey.CORE;
  readonly order = 2;
  readonly fields: ImportField[] = [
    ...CONTACT_LINK_FIELDS,
    importField('email', ImportFieldKind.EMAIL, ALIASES.email),
    importField('city', ImportFieldKind.TEXT, ALIASES.city),
    importField('source', ImportFieldKind.TEXT, ALIASES.source),
    importField('topic', ImportFieldKind.TEXT, ALIASES.topic),
    importField('need', ImportFieldKind.TEXT, ALIASES.need),
    importField('budget', ImportFieldKind.MONEY, ALIASES.budget),
  ];

  constructor(
    registry: ImportRegistryService,
    private readonly leads: LeadService,
    @Inject(LEAD_REPOSITORY_TOKEN) private readonly store: LeadRepositoryPort,
    @Inject(CONTACT_INTAKE_PORT) private readonly contacts: ContactIntakePort
  ) {
    super(registry);
  }

  async importRow(
    row: ImportRow,
    options: ImportOptions
  ): Promise<ImportSkipReason | null> {
    if (!row.contactPhone) return ImportSkipReason.MISSING_VALUE;
    const contact = await this.contacts.findOrCreate({
      name: (row.contactName ?? row.contactPhone).slice(0, NAME_LENGTH),
      phone: row.contactPhone,
      ...(row.email ? { email: row.email } : {}),
    });
    const isDuplicate =
      !contact.isNew && (await this.store.hasEarlierLead(contact.id));
    if (isDuplicate && !options.isDuplicateAllowed)
      return ImportSkipReason.DUPLICATE;
    await this.leads.create(
      {
        contactId: contact.id,
        source: cutTo(row.source, SHORT_LENGTH) ?? undefined,
        city: cutTo(row.city, SHORT_LENGTH) ?? undefined,
        topic: cutTo(row.topic, TOPIC_LENGTH) ?? undefined,
        need: cutTo(row.need, NEED_LENGTH) ?? undefined,
        budget: row.budget ? Number(row.budget) : null,
      },
      LeadChannel.IMPORT
    );
    return null;
  }
}
