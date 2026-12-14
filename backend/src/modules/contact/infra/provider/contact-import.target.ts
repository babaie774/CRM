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
  ImportRegistryService,
  RegisteredImportTarget,
} from '@modules/base/data-import/use-case/service';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import { CONTACT_DUPLICATE_LIMIT } from '../../domain/constant';
import { ContactType, LifecycleStage } from '../../domain/enum';
import {
  CONTACT_REPOSITORY_TOKEN,
  ContactRepositoryPort,
} from '../../domain/interface';

import { CONTACT_IMPORT_ALIASES } from './contact-import-columns-i18n';

const TAG_SEPARATOR = /[,،;|]/;
/** Column lengths of the contact table. */
const NAME_LENGTH = 160;
const SHORT_LENGTH = 60;
const JOB_TITLE_LENGTH = 80;
const ADDRESS_LENGTH = 300;
const CODE_LENGTH = 20;
const field = (key: string, kind = ImportFieldKind.TEXT): ImportField => ({
  key,
  kind,
  isRequired: false,
  aliases: CONTACT_IMPORT_ALIASES[key] ?? [],
});

/** Contacts from a file (01.13, 16.07): one per phone or email unless duplicates are allowed. */
@Injectable()
export class ContactImportTarget extends RegisteredImportTarget {
  readonly key = 'contacts';
  readonly packageKey = PackageKey.CORE;
  readonly order = 1;
  /** A name, or a first and last name, is checked per row. */
  readonly fields: ImportField[] = [
    field('name'),
    field('firstName'),
    field('lastName'),
    field('phone', ImportFieldKind.PHONE),
    field('email', ImportFieldKind.EMAIL),
    field('city'),
    field('address'),
    field('company'),
    field('jobTitle'),
    field('nationalId'),
    field('birthDate', ImportFieldKind.DATE),
    field('source'),
    field('tags'),
    field('notes'),
  ];

  constructor(
    registry: ImportRegistryService,
    @Inject(CONTACT_REPOSITORY_TOKEN)
    private readonly contacts: ContactRepositoryPort,
    private readonly context: RequestContextService
  ) {
    super(registry);
  }

  async importRow(
    row: ImportRow,
    options: ImportOptions
  ): Promise<ImportSkipReason | null> {
    const name =
      row.name ?? [row.firstName, row.lastName].filter(Boolean).join(' ');
    if (!name.trim()) return ImportSkipReason.MISSING_VALUE;
    const phones = row.phone ? [row.phone] : [];
    const emails = row.email ? [row.email] : [];
    if (!options.isDuplicateAllowed && (phones.length || emails.length)) {
      const duplicates = await this.contacts.findDuplicates(
        phones,
        emails,
        null,
        CONTACT_DUPLICATE_LIMIT
      );
      if (duplicates.length) return ImportSkipReason.DUPLICATE;
    }
    const description = [row.company, row.notes].filter(Boolean).join('\n');
    await this.contacts.create({
      type: ContactType.PERSON,
      name: name.trim().slice(0, NAME_LENGTH),
      phones,
      emails,
      primaryPhone: phones[0] ?? null,
      city: cutTo(row.city, SHORT_LENGTH),
      address: cutTo(row.address, ADDRESS_LENGTH),
      jobTitle: cutTo(row.jobTitle, JOB_TITLE_LENGTH),
      nationalId: cutTo(row.nationalId, CODE_LENGTH),
      birthDate: row.birthDate ?? null,
      source: cutTo(row.source, SHORT_LENGTH),
      description: description || null,
      tags: (row.tags ?? '')
        .split(TAG_SEPARATOR)
        .map(tag => tag.trim())
        .filter(Boolean),
      lifecycleStage: LifecycleStage.LEAD,
      ownerUserId: this.context.getUserId(),
    });
    return null;
  }
}
