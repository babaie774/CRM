import {
  ACTIVITY_LOGGED_EVENT,
  ActivityLoggedEvent,
} from '@modules/activity/domain/event';
import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_MERGED_EVENT,
  ContactMergedEvent,
} from '@modules/contact/domain/event';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  CUSTOM_FIELD_STAGE_PORT,
  CustomFieldStagePort,
} from '@modules/custom-field/use-case/port';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import {
  DEAL_AUDIT_ENTITY,
  DEAL_MESSAGES,
  DEAL_RELATED_TYPE,
} from '../../domain/constant';
import { Deal, PipelineStage } from '../../domain/entity';
import { DealHistoryAction, DealStatus } from '../../domain/enum';
import {
  DEAL_REPOSITORY_TOKEN,
  DealRepositoryPort,
} from '../../domain/interface';
import { missingRequiredFields } from '../../domain/util';
import { SaveDealRequestDto } from '../dto';

import { PipelineService } from './pipeline.service';

const MS_IN_SECOND = 1000;

/** Deal changes: create, edit, move, win, lose, reopen (05.03–05.12). */
@Injectable()
export class DealService {
  constructor(
    @Inject(DEAL_REPOSITORY_TOKEN) private readonly deals: DealRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly pipelines: PipelineService,
    private readonly context: RequestContextService,
    private readonly audit: AuditService,
    @Inject(CUSTOM_FIELD_STAGE_PORT)
    private readonly customFields: CustomFieldStagePort
  ) {}

  async getById(id: string): Promise<Deal> {
    const deal = await this.deals.findById(id);
    if (!deal) {
      throw AppException.notFound(DEAL_MESSAGES.NOT_FOUND);
    }
    return deal;
  }

  async create(input: SaveDealRequestDto): Promise<Deal> {
    await this.checkContact(input.contactId);
    const pipeline = input.pipelineId
      ? await this.pipelines.getById(input.pipelineId)
      : await this.pipelines.getDefault();
    const stages = await this.pipelines.findStages([pipeline.id]);
    const stage = input.stageId
      ? stages.find(row => row.id === input.stageId)
      : stages[0];
    if (!stage) {
      throw AppException.badRequest(DEAL_MESSAGES.STAGE_NOT_IN_PIPELINE);
    }
    const now = new Date();
    const draft = Object.assign(new Deal(), this.toValues(input), {
      competitors: input.competitors ?? [],
    });
    this.checkRequired(draft, stage);
    const deal = await this.deals.create({
      ...this.toValues(input),
      pipelineId: pipeline.id,
      stageId: stage.id,
      status: DealStatus.OPEN,
      stageEnteredAt: now,
      lastActivityAt: now,
      ownerUserId: await this.resolveOwner(input.ownerUserId),
    });
    await this.addHistory(deal, {
      action: DealHistoryAction.CREATED,
      toStageId: stage.id,
    });
    await this.audit.recordEvent({
      entityType: DEAL_AUDIT_ENTITY,
      entityId: deal.id,
      action: AuditAction.CREATE,
    });
    return deal;
  }

  async update(id: string, input: SaveDealRequestDto): Promise<Deal> {
    const deal = await this.getById(id);
    if (input.contactId !== deal.contactId) {
      await this.checkContact(input.contactId);
    }
    const before = { ...deal };
    Object.assign(deal, this.toValues(input), {
      ownerUserId: input.ownerUserId
        ? await this.resolveOwner(input.ownerUserId)
        : deal.ownerUserId,
      lastActivityAt: new Date(),
    });
    const saved = await this.deals.save(deal);
    await this.audit.recordChanges(DEAL_AUDIT_ENTITY, before, saved);
    return saved;
  }

  /** Kanban drag: checks the stage rules first (05.03, 05.09). */
  async move(id: string, stageId: string): Promise<Deal> {
    const deal = await this.getOpen(id);
    if (deal.stageId === stageId) return deal;
    const stage = await this.getStageOf(deal.pipelineId, stageId);
    this.checkRequired(deal, stage);
    const missing = await this.customFields.missingForStage(deal.id, stage.id);
    if (missing.length) {
      throw AppException.badRequest(
        `${DEAL_MESSAGES.REQUIRED_FIELDS_MISSING}: ${missing.join(', ')}`
      );
    }
    return this.enterStage(deal, stage.id, { action: DealHistoryAction.MOVED });
  }

  async win(id: string): Promise<Deal> {
    const deal = await this.getOpen(id);
    return this.close(deal, DealStatus.WON, null);
  }

  async lose(id: string, reason: string): Promise<Deal> {
    const deal = await this.getOpen(id);
    return this.close(deal, DealStatus.LOST, reason.trim());
  }

  /** A closed deal opens again; its history stays (05.12). */
  async reopen(id: string, reason: string, stageId?: string): Promise<Deal> {
    const deal = await this.getById(id);
    if (deal.status === DealStatus.OPEN) {
      throw AppException.badRequest(DEAL_MESSAGES.NOT_CLOSED);
    }
    const stage = await this.getStageOf(
      deal.pipelineId,
      stageId ?? deal.stageId
    );
    deal.status = DealStatus.OPEN;
    deal.closedAt = null;
    deal.lostReason = null;
    return this.enterStage(deal, stage.id, {
      action: DealHistoryAction.REOPENED,
      reason: reason.trim(),
    });
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.deals.softDelete(id);
    await this.audit.recordEvent({
      entityType: DEAL_AUDIT_ENTITY,
      entityId: id,
      action: AuditAction.DELETE,
    });
  }

  @OnEvent(CONTACT_MERGED_EVENT, { async: true, promisify: true })
  async onContactMerged(event: ContactMergedEvent): Promise<void> {
    await this.deals.moveContact(event.sourceId, event.targetId);
  }

  /** A call or meeting logged on the deal resets its stale clock (05.14). */
  @OnEvent(ACTIVITY_LOGGED_EVENT, { async: true, promisify: true })
  async onActivityLogged(event: ActivityLoggedEvent): Promise<void> {
    if (event.relatedType === DEAL_RELATED_TYPE && event.relatedId) {
      await this.deals.touch(event.relatedId, event.occurredAt);
    }
  }

  private async close(
    deal: Deal,
    status: DealStatus,
    reason: string | null
  ): Promise<Deal> {
    const before = { ...deal };
    const now = new Date();
    deal.status = status;
    deal.closedAt = now;
    deal.lostReason = reason;
    deal.lastActivityAt = now;
    const saved = await this.deals.save(deal);
    await this.addHistory(saved, {
      action:
        status === DealStatus.WON
          ? DealHistoryAction.WON
          : DealHistoryAction.LOST,
      fromStageId: deal.stageId,
      reason,
    });
    await this.audit.recordChanges(DEAL_AUDIT_ENTITY, before, saved);
    return saved;
  }

  private async enterStage(
    deal: Deal,
    stageId: string,
    entry: { action: DealHistoryAction; reason?: string }
  ): Promise<Deal> {
    const now = new Date();
    const secondsInStage = Math.floor(
      (now.getTime() - deal.stageEnteredAt.getTime()) / MS_IN_SECOND
    );
    const fromStageId = deal.stageId;
    deal.stageId = stageId;
    deal.stageEnteredAt = now;
    deal.lastActivityAt = now;
    const saved = await this.deals.save(deal);
    await this.deals.addHistory({
      dealId: saved.id,
      action: entry.action,
      fromStageId,
      toStageId: stageId,
      secondsInStage,
      reason: entry.reason ?? null,
      actorUserId: this.context.getUserId(),
    });
    return saved;
  }

  private addHistory(
    deal: Deal,
    entry: {
      action: DealHistoryAction;
      fromStageId?: string;
      toStageId?: string;
      reason?: string | null;
    }
  ): Promise<void> {
    return this.deals.addHistory({
      dealId: deal.id,
      action: entry.action,
      fromStageId: entry.fromStageId ?? null,
      toStageId: entry.toStageId ?? null,
      secondsInStage: null,
      reason: entry.reason ?? null,
      actorUserId: this.context.getUserId(),
    });
  }

  private async getOpen(id: string): Promise<Deal> {
    const deal = await this.getById(id);
    if (deal.status !== DealStatus.OPEN) {
      throw AppException.badRequest(DEAL_MESSAGES.NOT_OPEN);
    }
    return deal;
  }

  private async getStageOf(
    pipelineId: string,
    stageId: string
  ): Promise<PipelineStage> {
    const stages = await this.pipelines.findStages([pipelineId]);
    const stage = stages.find(row => row.id === stageId);
    if (!stage) {
      throw AppException.badRequest(DEAL_MESSAGES.STAGE_NOT_IN_PIPELINE);
    }
    return stage;
  }

  private checkRequired(deal: Deal, stage: PipelineStage): void {
    const missing = missingRequiredFields(deal, stage);
    if (missing.length) {
      throw AppException.badRequest(
        `${DEAL_MESSAGES.REQUIRED_FIELDS_MISSING}: ${missing.join(', ')}`
      );
    }
  }

  private async checkContact(contactId: string): Promise<void> {
    if (!(await this.contacts.exists(contactId))) {
      throw AppException.notFound(DEAL_MESSAGES.CONTACT_NOT_FOUND);
    }
  }

  /** AGENT users own what they create; OWNER and MANAGER may hand a deal to another member. */
  private async resolveOwner(requested: string | undefined): Promise<string> {
    const actor = this.context.getActor();
    if (!requested || !TENANT_WIDE_ROLES.includes(actor.role)) {
      return actor.userId;
    }
    if (!(await this.users.isActiveMember(requested))) {
      throw AppException.badRequest(DEAL_MESSAGES.NOT_FOUND);
    }
    return requested;
  }

  private toValues(input: SaveDealRequestDto): Partial<Deal> {
    return {
      title: input.title.trim(),
      contactId: input.contactId,
      value: input.value ?? null,
      probability: input.probability ?? null,
      expectedCloseDate: input.expectedCloseDate?.slice(0, 10) ?? null,
      competitors: (input.competitors ?? [])
        .map(name => name.trim())
        .filter(Boolean),
      notes: input.notes?.trim() || null,
    };
  }
}
