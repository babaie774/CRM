import { PackageKey } from '@modules/base/auth/domain/enum';
import {
  ImportField,
  ImportFieldKind,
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
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_INTAKE_PORT,
  ContactIntakePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { ActivityType } from '../../domain/enum';
import {
  ACTIVITY_REPOSITORY_TOKEN,
  ActivityRepositoryPort,
} from '../../domain/interface';

import {
  ACTIVITY_IMPORT_ALIASES as ALIASES,
  ACTIVITY_TYPE_WORDS,
} from './activity-import-columns-i18n';

const SUBJECT_LENGTH = 160;
const NAME_LENGTH = 160;
const NOON = 'T12:00:00Z';

const typeOf = (text: string | undefined): ActivityType => {
  const value = (text ?? '').toLowerCase();
  const match = Object.entries(ACTIVITY_TYPE_WORDS).find(([, words]) =>
    words.some(word => value.includes(word))
  );
  return (match?.[0] as ActivityType | undefined) ?? ActivityType.NOTE;
};

/** Past calls, meetings and notes from another CRM, on each customer's history (16.07). */
@Injectable()
export class ActivityImportTarget extends RegisteredImportTarget {
  readonly key = 'activities';
  readonly packageKey = PackageKey.CORE;
  readonly order = 4;
  readonly fields: ImportField[] = [
    ...CONTACT_LINK_FIELDS,
    importField('date', ImportFieldKind.DATE, ALIASES.date, true),
    importField('type', ImportFieldKind.TEXT, ALIASES.type),
    importField('subject', ImportFieldKind.TEXT, ALIASES.subject),
    importField('body', ImportFieldKind.TEXT, ALIASES.body),
    importField(
      'durationMinutes',
      ImportFieldKind.NUMBER,
      ALIASES.durationMinutes
    ),
  ];

  constructor(
    registry: ImportRegistryService,
    @Inject(ACTIVITY_REPOSITORY_TOKEN)
    private readonly activities: ActivityRepositoryPort,
    @Inject(CONTACT_INTAKE_PORT) private readonly contacts: ContactIntakePort,
    private readonly context: RequestContextService
  ) {
    super(registry);
  }

  async importRow(row: ImportRow): Promise<ImportSkipReason | null> {
    if (!row.contactPhone || !row.date) return ImportSkipReason.MISSING_VALUE;
    if (!row.subject && !row.body) return ImportSkipReason.MISSING_VALUE;
    const contact = await this.contacts.findOrCreate({
      name: (row.contactName ?? row.contactPhone).slice(0, NAME_LENGTH),
      phone: row.contactPhone,
    });
    const minutes = row.durationMinutes
      ? Math.round(Number(row.durationMinutes))
      : null;
    await this.activities.create({
      type: typeOf(row.type),
      direction: null,
      subject: row.subject?.slice(0, SUBJECT_LENGTH) ?? null,
      body: row.body ?? null,
      outcome: null,
      occurredAt: new Date(`${row.date}${NOON}`),
      durationMinutes: minutes !== null && minutes >= 0 ? minutes : null,
      contactId: contact.id,
      relatedType: null,
      relatedId: null,
      mentionedUserIds: [],
      ownerUserId: this.context.getUserId(),
    });
    return null;
  }
}
