import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  ATTRIBUTION_MAX_DAYS,
  CAMPAIGN_MESSAGES as M,
  MS_IN_DAY,
  TOUCH_LIMIT_PER_CONTACT,
} from '../../domain/constant';
import { CampaignTouch } from '../../domain/entity';
import { AttributionModel, TouchKind } from '../../domain/enum';
import {
  ATTRIBUTION_READER_PORT,
  AttributionReaderPort,
  CAMPAIGN_REPOSITORY_TOKEN,
  CampaignRepositoryPort,
  TOUCH_STORE_PORT,
  TouchStorePort,
} from '../../domain/interface';
import { touchShares } from '../../domain/util';
import {
  AddTouchRequestDto,
  AttributionQueryRequestDto,
  AttributionReportResponseDto,
  AttributionRowResponseDto,
  TouchResponseDto,
} from '../dto';
import { CampaignTouchPort, LeadTouchInput } from '../port';

interface TouchFacts {
  kind: TouchKind;
  campaignId: string | null;
  referrerContactId: string | null;
  source: string | null;
}

const keyOf = (touch: TouchFacts): string =>
  touch.campaignId ?? touch.referrerContactId ?? touch.source ?? '';

/**
 * Multi-touch attribution (25.08): every campaign, referral or source a
 * customer met is kept, and paid revenue is shared between them by a model.
 */
@Injectable()
export class AttributionService implements CampaignTouchPort {
  constructor(
    @Inject(TOUCH_STORE_PORT) private readonly store: TouchStorePort,
    @Inject(ATTRIBUTION_READER_PORT)
    private readonly reader: AttributionReaderPort,
    @Inject(CAMPAIGN_REPOSITORY_TOKEN)
    private readonly campaigns: CampaignRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort
  ) {}

  async recordLeadTouch(input: LeadTouchInput): Promise<void> {
    const facts: TouchFacts[] = [];
    if (input.campaignId)
      facts.push(this.facts(TouchKind.CAMPAIGN, input.campaignId));
    if (input.referrerContactId)
      facts.push(this.facts(TouchKind.REFERRAL, input.referrerContactId));
    if (!input.campaignId && input.source)
      facts.push(this.facts(TouchKind.SOURCE, input.source));
    if (facts.length === 0) return;
    const known = await this.store
      .of(CampaignTouch)
      .findAll(
        { contactId: input.contactId },
        { touchedAt: 'DESC' },
        TOUCH_LIMIT_PER_CONTACT
      );
    if (known.length >= TOUCH_LIMIT_PER_CONTACT) return;
    const seen = new Set(known.map(touch => `${touch.kind}:${keyOf(touch)}`));
    for (const fact of facts) {
      if (seen.has(`${fact.kind}:${keyOf(fact)}`)) continue;
      await this.store.of(CampaignTouch).create({
        ...fact,
        contactId: input.contactId,
        leadId: input.leadId,
        touchedAt: new Date(),
        note: null,
      });
    }
  }

  async touches(contactId: string): Promise<TouchResponseDto[]> {
    await this.mustSeeContact(contactId);
    const rows = await this.store
      .of(CampaignTouch)
      .findAll({ contactId }, { touchedAt: 'ASC' }, TOUCH_LIMIT_PER_CONTACT);
    return this.describe(rows);
  }

  async add(
    contactId: string,
    input: AddTouchRequestDto
  ): Promise<TouchResponseDto[]> {
    await this.mustSeeContact(contactId);
    const fact = await this.checkedFacts(input);
    const count = await this.store.of(CampaignTouch).count({ contactId });
    if (count >= TOUCH_LIMIT_PER_CONTACT)
      throw AppException.badRequest(M.TOUCH_TOO_MANY);
    await this.store.of(CampaignTouch).create({
      ...fact,
      contactId,
      leadId: null,
      touchedAt: input.touchedAt ? new Date(input.touchedAt) : new Date(),
      note: input.note?.trim() || null,
    });
    return this.touches(contactId);
  }

  async remove(id: string): Promise<void> {
    const touch = await this.store.of(CampaignTouch).findById(id);
    if (!touch) throw AppException.notFound(M.TOUCH_NOT_FOUND);
    await this.mustSeeContact(touch.contactId);
    await this.store.of(CampaignTouch).softDelete(id);
  }

  async report(
    query: AttributionQueryRequestDto
  ): Promise<AttributionReportResponseDto> {
    const model = query.model ?? AttributionModel.LINEAR;
    const from = new Date(query.from);
    const to = new Date(new Date(query.to).getTime() + MS_IN_DAY);
    const days = (to.getTime() - from.getTime()) / MS_IN_DAY;
    if (!(days > 0) || days > ATTRIBUTION_MAX_DAYS)
      throw AppException.badRequest(M.RANGE_INVALID);
    const paid = await this.reader.paidRevenue(from, to);
    const totalRevenue = paid.reduce((sum, row) => sum + row.amount, 0);
    const touches = await this.reader.touchesBefore(
      paid.map(row => row.contactId),
      to
    );
    const byContact = new Map<string, CampaignTouch[]>();
    for (const touch of touches) {
      const list = byContact.get(touch.contactId) ?? [];
      list.push(touch);
      byContact.set(touch.contactId, list);
    }
    const rows = new Map<
      string,
      AttributionRowResponseDto & { ids: Set<string> }
    >();
    let unattributed = 0;
    for (const { contactId, amount } of paid) {
      const list = byContact.get(contactId) ?? [];
      if (list.length === 0) {
        unattributed += amount;
        continue;
      }
      const shares = touchShares(list.length, model);
      list.forEach((touch, index) => {
        const id = `${touch.kind}:${keyOf(touch)}`;
        const row = rows.get(id) ?? {
          kind: touch.kind,
          key: keyOf(touch),
          label: '',
          customers: 0,
          touches: 0,
          revenue: 0,
          ids: new Set<string>(),
        };
        row.touches += 1;
        row.revenue += amount * shares[index];
        row.ids.add(contactId);
        row.customers = row.ids.size;
        rows.set(id, row);
      });
    }
    const list = [...rows.values()];
    const labels = await this.labels(list);
    return {
      model,
      totalRevenue,
      unattributed,
      rows: list
        .map(({ ids: _ids, ...row }) => ({
          ...row,
          revenue: Math.round(row.revenue),
          label: labels.get(row.key) ?? row.key,
        }))
        .sort((a, b) => b.revenue - a.revenue),
    };
  }

  private facts(kind: TouchKind, value: string): TouchFacts {
    return {
      kind,
      campaignId: kind === TouchKind.CAMPAIGN ? value : null,
      referrerContactId: kind === TouchKind.REFERRAL ? value : null,
      source: kind === TouchKind.SOURCE ? value.trim() : null,
    };
  }

  private async checkedFacts(input: AddTouchRequestDto): Promise<TouchFacts> {
    if (input.kind === TouchKind.CAMPAIGN && input.campaignId) {
      const names = await this.campaigns.findNames([input.campaignId]);
      if (!names.has(input.campaignId))
        throw AppException.notFound(M.NOT_FOUND);
      return this.facts(TouchKind.CAMPAIGN, input.campaignId);
    }
    if (input.kind === TouchKind.REFERRAL && input.referrerContactId) {
      const names = await this.contacts.findNames([input.referrerContactId]);
      if (!names.has(input.referrerContactId))
        throw AppException.notFound(M.CONTACT_NOT_FOUND);
      return this.facts(TouchKind.REFERRAL, input.referrerContactId);
    }
    if (input.kind === TouchKind.SOURCE && input.source?.trim())
      return this.facts(TouchKind.SOURCE, input.source);
    throw AppException.badRequest(M.TOUCH_EMPTY);
  }

  private async describe(rows: CampaignTouch[]): Promise<TouchResponseDto[]> {
    const campaignNames = await this.campaigns.findNames(
      rows.flatMap(row => (row.campaignId ? [row.campaignId] : []))
    );
    const people = await this.contacts.findNames(
      rows.flatMap(row =>
        row.referrerContactId ? [row.referrerContactId] : []
      )
    );
    return rows.map(row => ({
      id: row.id,
      kind: row.kind,
      campaignId: row.campaignId,
      campaignName: row.campaignId
        ? (campaignNames.get(row.campaignId) ?? null)
        : null,
      referrerContactId: row.referrerContactId,
      referrerName: row.referrerContactId
        ? (people.get(row.referrerContactId) ?? null)
        : null,
      source: row.source,
      leadId: row.leadId,
      touchedAt: row.touchedAt,
      note: row.note,
    }));
  }

  private async labels(
    rows: AttributionRowResponseDto[]
  ): Promise<Map<string, string>> {
    const ids = (kind: TouchKind) =>
      rows.filter(row => row.kind === kind).map(row => row.key);
    const campaignNames = await this.campaigns.findNames(
      ids(TouchKind.CAMPAIGN)
    );
    const people = await this.contacts.findNames(ids(TouchKind.REFERRAL));
    return new Map([...campaignNames, ...people]);
  }

  private async mustSeeContact(contactId: string): Promise<void> {
    if (!(await this.contacts.exists(contactId)))
      throw AppException.notFound(M.CONTACT_NOT_FOUND);
  }
}
