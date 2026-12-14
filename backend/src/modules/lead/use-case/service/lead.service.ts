import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

import { LEAD_AUDIT_ENTITY, LEAD_MESSAGES } from '../../domain/constant';
import { Lead } from '../../domain/entity';
import {
  LeadChannel,
  LeadHistoryKind,
  LeadQuality,
  LeadStatus,
} from '../../domain/enum';
import { LEAD_SAVED_EVENT, LeadSavedEvent } from '../../domain/event';
import {
  LEAD_LOST_REASON_REPOSITORY_TOKEN,
  LEAD_REPOSITORY_TOKEN,
  LeadLostReasonRepositoryPort,
  LeadRepositoryPort,
} from '../../domain/interface';
import { isClosedStatus, isReopening } from '../../domain/util';
import {
  ChangeLeadStatusRequestDto,
  CreateLeadRequestDto,
  SaveLeadRequestDto,
} from '../dto';

import { LeadAssignmentService } from './lead-assignment.service';
import { LeadHistoryService } from './lead-history.service';
import { LeadReferenceService } from './lead-reference.service';

/** Leads entered by staff, web forms or API keys (02.01, 02.03, 02.04). */
@Injectable()
export class LeadService {
  constructor(
    @Inject(LEAD_REPOSITORY_TOKEN) private readonly leads: LeadRepositoryPort,
    @Inject(LEAD_LOST_REASON_REPOSITORY_TOKEN)
    private readonly reasons: LeadLostReasonRepositoryPort,
    private readonly references: LeadReferenceService,
    private readonly assignment: LeadAssignmentService,
    private readonly history: LeadHistoryService,
    private readonly context: RequestContextService,
    private readonly audit: AuditService,
    private readonly events: EventEmitter2
  ) {}

  async create(
    input: CreateLeadRequestDto,
    channel: LeadChannel = LeadChannel.MANUAL
  ): Promise<Lead> {
    await this.references.check(input);
    const target = await this.references.resolveContact(input);
    const isReturning =
      !target.isNew || (await this.leads.hasEarlierLead(target.id));
    const lead = await this.leads.create({
      ...this.toValues(input),
      contactId: target.id,
      channel,
      isReturning,
      status: target.needsReview ? LeadStatus.NEEDS_REVIEW : LeadStatus.NEW,
    });
    await this.history.record({
      leadId: lead.id,
      kind: LeadHistoryKind.CREATED,
      to: lead.status,
      isSystem: channel !== LeadChannel.MANUAL,
    });
    await this.audit.recordEvent({
      entityType: LEAD_AUDIT_ENTITY,
      entityId: lead.id,
      action: AuditAction.CREATE,
    });
    if (channel === LeadChannel.MANUAL && !this.isManager()) {
      await this.assignment.assignTo(lead, this.context.getUserId());
    }
    await this.announce(lead.id, true);
    return (await this.leads.findByIdTenantWide(lead.id)) as Lead;
  }

  async update(id: string, input: SaveLeadRequestDto): Promise<Lead> {
    const lead = await this.getById(id);
    await this.references.check(input);
    const before = { ...lead };
    Object.assign(lead, this.toValues(input));
    const saved = await this.leads.save(lead);
    await this.audit.recordChanges(LEAD_AUDIT_ENTITY, before, saved);
    await this.announce(id, false);
    return saved;
  }

  async changeStatus(
    id: string,
    input: ChangeLeadStatusRequestDto
  ): Promise<Lead> {
    const lead = await this.getById(id);
    if (lead.status === input.status) return lead;
    await this.checkStatusInput(lead.status, input);
    const from = lead.status;
    lead.status = input.status;
    lead.closedAt = isClosedStatus(input.status) ? new Date() : null;
    lead.lostReasonId =
      input.status === LeadStatus.LOST ? (input.lostReasonId ?? null) : null;
    lead.lostNote =
      input.status === LeadStatus.LOST ? (input.note?.trim() ?? null) : null;
    if (input.status === LeadStatus.INVALID) lead.quality = LeadQuality.INVALID;
    const saved = await this.leads.save(lead);
    await this.history.record({
      leadId: id,
      kind: LeadHistoryKind.STATUS,
      from,
      to: input.status,
      note: input.note?.trim() || null,
    });
    await this.audit.recordChanges(
      LEAD_AUDIT_ENTITY,
      { ...saved, status: from },
      saved
    );
    return saved;
  }

  async getById(id: string): Promise<Lead> {
    const lead = await this.leads.findById(id);
    if (!lead) throw AppException.notFound(LEAD_MESSAGES.NOT_FOUND);
    return lead;
  }

  private async checkStatusInput(
    from: LeadStatus,
    input: ChangeLeadStatusRequestDto
  ): Promise<void> {
    if (isReopening(from, input.status) && !input.note?.trim()) {
      throw AppException.badRequest(LEAD_MESSAGES.REOPEN_NOTE_REQUIRED);
    }
    if (input.status !== LeadStatus.LOST) return;
    if (!input.lostReasonId) {
      throw AppException.badRequest(LEAD_MESSAGES.LOST_REASON_REQUIRED);
    }
    if (!(await this.reasons.findById(input.lostReasonId))) {
      throw AppException.badRequest(LEAD_MESSAGES.LOST_REASON_INVALID);
    }
  }

  private toValues(input: SaveLeadRequestDto): Partial<Lead> {
    const values: Partial<Lead> = {};
    const text = (value: string | undefined) => value?.trim() || null;
    if (input.source !== undefined) values.source = text(input.source);
    if (input.city !== undefined) values.city = text(input.city);
    if (input.topic !== undefined) values.topic = text(input.topic);
    if (input.need !== undefined) values.need = text(input.need);
    if (input.utm !== undefined) values.utm = { ...input.utm };
    const direct = [
      'campaignId',
      'referrerContactId',
      'interestProductIds',
      'budget',
      'timeframe',
      'readiness',
      'manualScore',
      'quality',
    ] as const;
    for (const key of direct) {
      if (input[key] !== undefined)
        Object.assign(values, { [key]: input[key] });
    }
    if (input.objections !== undefined) {
      values.objections = [
        ...new Set(input.objections.map(item => item.trim())),
      ];
    }
    return values;
  }

  private isManager(): boolean {
    return TENANT_WIDE_ROLES.includes(this.context.getActor().role);
  }

  private async announce(leadId: string, isNew: boolean): Promise<void> {
    const event: LeadSavedEvent = {
      tenantId: this.context.getTenantId(),
      leadId,
      isNew,
    };
    await this.events.emitAsync(LEAD_SAVED_EVENT, event);
  }
}
