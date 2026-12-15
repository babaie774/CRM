import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_INTAKE_PORT,
  ContactIntakePort,
} from '@modules/contact/use-case/port';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { LEAD_BATCH_SIZE, LEAD_MESSAGES } from '../../domain/constant';
import { Lead } from '../../domain/entity';
import { LeadHistoryKind } from '../../domain/enum';
import {
  LEAD_REPOSITORY_TOKEN,
  LeadRepositoryPort,
} from '../../domain/interface';
import { AssignLeadRequestDto, TransferLeadsRequestDto } from '../dto';

import { LeadHistoryService } from './lead-history.service';

export interface AssignOptions {
  note?: string | null;
  /** Routing and jobs act without a user. */
  isSystem?: boolean;
  kind?: LeadHistoryKind;
}

const LEAD_LINK = (id: string) => `/leads/${id}`;

/** Manual hand-over (03.01), transfer with a reason (03.08, 03.09), and the system's moves. */
@Injectable()
export class LeadAssignmentService {
  constructor(
    @Inject(LEAD_REPOSITORY_TOKEN) private readonly leads: LeadRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    @Inject(CONTACT_INTAKE_PORT) private readonly intake: ContactIntakePort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    private readonly history: LeadHistoryService,
    private readonly context: RequestContextService
  ) {}

  /** Agents may only take an unassigned lead for themselves. */
  async assign(id: string, input: AssignLeadRequestDto): Promise<Lead> {
    const lead = await this.leads.findByIdTenantWide(id);
    if (!lead) throw AppException.notFound(LEAD_MESSAGES.NOT_FOUND);
    const actor = this.context.getActor();
    const isManager = TENANT_WIDE_ROLES.includes(actor.role);
    const isSelfPickup = input.userId === actor.userId && !lead.ownerUserId;
    if (!isManager && !isSelfPickup) {
      throw AppException.forbidden(LEAD_MESSAGES.ONLY_MANAGERS_ASSIGN);
    }
    if (lead.ownerUserId === input.userId) {
      throw AppException.badRequest(LEAD_MESSAGES.SAME_OWNER);
    }
    const reason = input.reason?.trim() || null;
    if (lead.ownerUserId && !reason) {
      throw AppException.badRequest(LEAD_MESSAGES.TRANSFER_REASON_REQUIRED);
    }
    return this.assignTo(lead, input.userId, { note: reason });
  }

  async transfer(input: TransferLeadsRequestDto): Promise<number> {
    const ids = await this.leads.findOpenIdsByOwner(
      input.fromUserId,
      LEAD_BATCH_SIZE
    );
    for (const id of ids) {
      const lead = await this.leads.findByIdTenantWide(id);
      if (lead)
        await this.assignTo(lead, input.toUserId, {
          note: input.reason.trim(),
        });
    }
    return ids.length;
  }

  async assignTo(
    lead: Lead,
    userId: string | null,
    options: AssignOptions = {}
  ): Promise<Lead> {
    const { note = null, isSystem = false } = options;
    const kind = options.kind ?? LeadHistoryKind.ASSIGNED;
    if (userId && !(await this.users.isActiveMember(userId))) {
      throw AppException.badRequest(LEAD_MESSAGES.USER_INVALID);
    }
    const from = lead.ownerUserId;
    lead.ownerUserId = userId;
    lead.assignedAt = userId ? new Date() : null;
    const saved = await this.leads.save(lead);
    await this.history.record({
      leadId: lead.id,
      kind,
      from,
      to: userId,
      note,
      isSystem,
    });
    if (userId) {
      await this.intake.assignOwnerIfEmpty(lead.contactId, userId);
      if (userId !== this.actorOrNull(isSystem)) {
        await this.notifier.notify({
          userIds: [userId],
          title: LEAD_MESSAGES.ASSIGNED_TITLE,
          link: LEAD_LINK(lead.id),
        });
      }
    }
    return saved;
  }

  private actorOrNull(isSystem: boolean): string | null {
    return isSystem ? null : this.context.getUserId();
  }
}
