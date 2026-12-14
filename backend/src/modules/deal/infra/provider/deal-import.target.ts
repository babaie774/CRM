import { PackageKey } from '@modules/base/auth/domain/enum';
import {
  cutTo,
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

import {
  DEAL_NOTES_MAX_LENGTH,
  DEAL_TITLE_MAX_LENGTH,
} from '../../domain/constant';
import { PipelineStage } from '../../domain/entity';
import { DealStatus } from '../../domain/enum';
import {
  DEAL_REPOSITORY_TOKEN,
  DealRepositoryPort,
} from '../../domain/interface';
import { PipelineService } from '../../use-case/service';

import { createdHistory } from './deal-history.util';
import {
  DEAL_IMPORT_ALIASES as ALIASES,
  DEAL_LOST_WORDS,
  DEAL_WON_WORDS,
} from './deal-import-columns-i18n';

const NAME_LENGTH = 160;
const NOON = 'T12:00:00Z';

const sameName = (a: string, b: string): boolean =>
  a.replace(/\s|‌/g, '') === b.replace(/\s|‌/g, '');

const statusOf = (text: string | undefined): DealStatus => {
  const value = (text ?? '').toLowerCase();
  // A lost word can hold a won word: lost words are checked first.
  if (DEAL_LOST_WORDS.some(word => value.includes(word)))
    return DealStatus.LOST;
  if (DEAL_WON_WORDS.some(word => value.includes(word))) return DealStatus.WON;
  return DealStatus.OPEN;
};

/**
 * Deals from another CRM into the default pipeline (16.07): the stage by
 * name, else the first one; won and lost rows are closed without the
 * commission, loyalty or automation steps a live win would start.
 */
@Injectable()
export class DealImportTarget extends RegisteredImportTarget {
  readonly key = 'deals';
  readonly packageKey = PackageKey.MARKETING;
  readonly order = 2;
  readonly fields: ImportField[] = [
    ...CONTACT_LINK_FIELDS,
    importField('title', ImportFieldKind.TEXT, ALIASES.title, true),
    importField('value', ImportFieldKind.MONEY, ALIASES.value),
    importField('stage', ImportFieldKind.TEXT, ALIASES.stage),
    importField('status', ImportFieldKind.TEXT, ALIASES.status),
    importField('closeDate', ImportFieldKind.DATE, ALIASES.closeDate),
    importField('notes', ImportFieldKind.TEXT, ALIASES.notes),
  ];

  constructor(
    registry: ImportRegistryService,
    private readonly pipelines: PipelineService,
    @Inject(DEAL_REPOSITORY_TOKEN) private readonly deals: DealRepositoryPort,
    @Inject(CONTACT_INTAKE_PORT) private readonly contacts: ContactIntakePort,
    private readonly context: RequestContextService
  ) {
    super(registry);
  }

  async importRow(row: ImportRow): Promise<ImportSkipReason | null> {
    if (!row.contactPhone || !row.title) return ImportSkipReason.MISSING_VALUE;
    const pipeline = await this.pipelines.getDefault();
    const stages = await this.pipelines.findStages([pipeline.id]);
    const stage = this.stageFor(stages, row.stage);
    if (!stage) return ImportSkipReason.NOT_FOUND;
    const contact = await this.contacts.findOrCreate({
      name: (row.contactName ?? row.contactPhone).slice(0, NAME_LENGTH),
      phone: row.contactPhone,
    });
    const status = statusOf(row.status);
    const now = new Date();
    const closedAt =
      status === DealStatus.OPEN
        ? null
        : row.closeDate
          ? new Date(`${row.closeDate}${NOON}`)
          : now;
    const deal = await this.deals.create({
      title: row.title.slice(0, DEAL_TITLE_MAX_LENGTH),
      contactId: contact.id,
      pipelineId: pipeline.id,
      stageId: stage.id,
      value: row.value ? Number(row.value) : null,
      probability: null,
      expectedCloseDate:
        status === DealStatus.OPEN ? (row.closeDate ?? null) : null,
      status,
      closedAt,
      lostReason: null,
      competitors: [],
      notes: cutTo(row.notes, DEAL_NOTES_MAX_LENGTH),
      stageEnteredAt: now,
      lastActivityAt: now,
      ownerUserId: this.context.getUserId(),
    });
    await this.deals.addHistory(
      createdHistory(deal.id, stage.id, this.context.getUserId())
    );
    return null;
  }

  private stageFor(
    stages: PipelineStage[],
    name: string | undefined
  ): PipelineStage | undefined {
    const ordered = [...stages].sort((a, b) => a.sortOrder - b.sortOrder);
    if (!name) return ordered[0];
    return ordered.find(stage => sameName(stage.name, name)) ?? ordered[0];
  }
}
