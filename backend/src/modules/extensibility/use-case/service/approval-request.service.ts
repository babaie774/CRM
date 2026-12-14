import { AuditService } from '@modules/base/audit/use-case/service';
import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { WhereOf } from '@modules/base/repository/domain/type';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

import {
  APPROVAL_DECIDED_EVENT,
  EXT_AUDIT_APPROVAL,
  EXTENSIBILITY_MESSAGES as MSG,
} from '../../domain/constant';
import { ApprovalRequest } from '../../domain/entity';
import { ApprovalDecision, ApprovalStatus } from '../../domain/enum';
import { EXT_STORE_PORT, ExtStorePort } from '../../domain/interface';
import { decidesStep } from '../../domain/util';
import {
  ApprovalQueryRequestDto,
  ApprovalRequestResponseDto,
  CreateApprovalRequestDto,
  DecideApprovalRequestDto,
  toApprovalRequest,
} from '../dto';

import { ApprovalFlowService } from './approval-flow.service';

/** Pending requests scanned for "waiting on me"; chains are short. */
const WAITING_SCAN_MAX = 500;

interface ApprovalDecidedEvent {
  tenantId: string;
  requestId: string;
  flowKey: string;
  subjectKind: string | null;
  subjectId: string | null;
  status: ApprovalStatus;
}

/** Requests that walk an approval chain step by step (24.07). */
@Injectable()
export class ApprovalRequestService {
  constructor(
    @Inject(EXT_STORE_PORT) private readonly store: ExtStorePort,
    private readonly flows: ApprovalFlowService,
    private readonly audit: AuditService,
    private readonly context: RequestContextService,
    private readonly events: EventEmitter2
  ) {}

  private get requests() {
    return this.store.of(ApprovalRequest);
  }

  async findPage(
    query: ApprovalQueryRequestDto,
    page: PageRequest
  ): Promise<Page<ApprovalRequestResponseDto>> {
    const actor = this.context.getActor();
    const scope = query.scope ?? 'waiting';
    if (scope === 'waiting') return this.waiting(page);
    if (scope === 'all' && !TENANT_WIDE_ROLES.includes(actor.role)) {
      throw AppException.forbidden();
    }
    const where: WhereOf<ApprovalRequest> = {
      ...(query.status ? { status: query.status } : {}),
      ...(scope === 'mine' ? { requestedBy: actor.userId } : {}),
    };
    const result = await this.requests.findPage(where, page);
    return { ...result, items: result.items.map(row => this.toResponse(row)) };
  }

  async create(
    input: CreateApprovalRequestDto
  ): Promise<ApprovalRequestResponseDto> {
    const flow = await this.flows.activeByKey(input.flowKey);
    const isBelow =
      flow.autoApproveBelow !== null &&
      input.amount !== undefined &&
      input.amount <= Number(flow.autoApproveBelow);
    const request = await this.requests.create({
      flowId: flow.id,
      flowKey: flow.key,
      title: input.title.trim(),
      subjectKind: input.subjectKind ?? null,
      subjectId: input.subjectId ?? null,
      amount: input.amount === undefined ? null : String(input.amount),
      note: input.note?.trim() || null,
      status: isBelow ? ApprovalStatus.APPROVED : ApprovalStatus.PENDING,
      steps: flow.steps,
      currentStep: 0,
      decisions: [],
      requestedBy: this.context.getUserId(),
      decidedAt: isBelow ? new Date() : null,
    });
    await this.audit.recordChanges(EXT_AUDIT_APPROVAL, {}, request);
    if (isBelow) await this.announce(request);
    return this.toResponse(request);
  }

  async decide(
    id: string,
    input: DecideApprovalRequestDto
  ): Promise<ApprovalRequestResponseDto> {
    const request = await this.pending(id);
    const actor = this.context.getActor();
    const step = request.steps[request.currentStep];
    if (!step || !decidesStep(step, actor)) {
      throw AppException.forbidden(MSG.NOT_YOUR_STEP);
    }
    const before = { ...request, decisions: [...request.decisions] };
    request.decisions = [
      ...request.decisions,
      {
        step: request.currentStep,
        userId: actor.userId,
        decision: input.decision,
        note: input.note?.trim() || null,
        at: new Date().toISOString(),
      },
    ];
    const isLast = request.currentStep >= request.steps.length - 1;
    if (input.decision === ApprovalDecision.REJECT) {
      this.close(request, ApprovalStatus.REJECTED);
    } else if (isLast) {
      this.close(request, ApprovalStatus.APPROVED);
    } else {
      request.currentStep += 1;
    }
    const saved = await this.requests.save(request);
    await this.audit.recordChanges(EXT_AUDIT_APPROVAL, before, saved);
    if (saved.status !== ApprovalStatus.PENDING) await this.announce(saved);
    return this.toResponse(saved);
  }

  async cancel(id: string): Promise<ApprovalRequestResponseDto> {
    const request = await this.pending(id);
    const actor = this.context.getActor();
    if (
      request.requestedBy !== actor.userId &&
      !TENANT_WIDE_ROLES.includes(actor.role)
    ) {
      throw AppException.forbidden();
    }
    const before = { ...request };
    this.close(request, ApprovalStatus.CANCELLED);
    const saved = await this.requests.save(request);
    await this.audit.recordChanges(EXT_AUDIT_APPROVAL, before, saved);
    return this.toResponse(saved);
  }

  private async waiting(
    page: PageRequest
  ): Promise<Page<ApprovalRequestResponseDto>> {
    const actor = this.context.getActor();
    const rows = await this.requests.findAll(
      { status: ApprovalStatus.PENDING },
      { createdAt: 'ASC' },
      WAITING_SCAN_MAX
    );
    const mine = rows.filter(row => {
      const step = row.steps[row.currentStep];
      return Boolean(step) && decidesStep(step, actor);
    });
    const start = (page.page - 1) * page.limit;
    return {
      items: mine
        .slice(start, start + page.limit)
        .map(row => this.toResponse(row)),
      total: mine.length,
      page: page.page,
      limit: page.limit,
    };
  }

  private async pending(id: string): Promise<ApprovalRequest> {
    const request = await this.requests.findById(id);
    if (!request) throw AppException.notFound(MSG.REQUEST_NOT_FOUND);
    if (request.status !== ApprovalStatus.PENDING) {
      throw AppException.badRequest(MSG.REQUEST_CLOSED);
    }
    return request;
  }

  private close(request: ApprovalRequest, status: ApprovalStatus): void {
    request.status = status;
    request.decidedAt = new Date();
  }

  private async announce(request: ApprovalRequest): Promise<void> {
    const event: ApprovalDecidedEvent = {
      tenantId: request.tenantId,
      requestId: request.id,
      flowKey: request.flowKey,
      subjectKind: request.subjectKind,
      subjectId: request.subjectId,
      status: request.status,
    };
    await this.events.emitAsync(APPROVAL_DECIDED_EVENT, event);
  }

  private toResponse(row: ApprovalRequest): ApprovalRequestResponseDto {
    const step = row.steps[row.currentStep];
    const isMyTurn =
      row.status === ApprovalStatus.PENDING &&
      Boolean(step) &&
      decidesStep(step, this.context.getActor());
    return toApprovalRequest(row, isMyTurn);
  }
}
