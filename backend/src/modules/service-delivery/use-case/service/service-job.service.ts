import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  SERVICE_DELIVERY_MESSAGES as M,
  SD_AUDIT_JOB,
} from '../../domain/constant';
import { JobStep, ServiceJob } from '../../domain/entity';
import { ServiceJobStatus } from '../../domain/enum';
import {
  SD_STORE_PORT,
  ServiceDeliveryStorePort,
} from '../../domain/interface';
import {
  CreateJobRequestDto,
  JobQueryRequestDto,
  JobResponseDto,
  StepUpdateRequestDto,
} from '../dto';

import { ChecklistService } from './checklist.service';
import { StaffAccessService } from './staff-access.service';

const JOB_LINK = (id: string): string => `/services/${id}`;

/** A service done for a customer, step by step, then confirmed (25.16, 25.17). */
@Injectable()
export class ServiceJobService {
  constructor(
    @Inject(SD_STORE_PORT) private readonly store: ServiceDeliveryStorePort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    private readonly access: StaffAccessService,
    private readonly checklists: ChecklistService,
    private readonly audit: AuditService
  ) {}

  async list(query: JobQueryRequestDto): Promise<Page<JobResponseDto>> {
    const isAll = query.scope === 'all' && this.access.isManager();
    const page = await this.store.of(ServiceJob).findPage(
      {
        ...(isAll ? {} : { ownerUserId: this.access.userId() }),
        ...(query.contactId ? { contactId: query.contactId } : {}),
        ...(query.status ? { status: query.status } : {}),
      },
      query.toPageRequest()
    );
    return { ...page, items: await this.toResponses(page.items) };
  }

  async get(id: string): Promise<JobResponseDto> {
    const [response] = await this.toResponses([await this.findVisible(id)]);
    return response;
  }

  /** Staff may open a job they own, a job with a step for them, or any as a manager. */
  async findVisible(id: string): Promise<ServiceJob> {
    const job = await this.store.of(ServiceJob).findById(id);
    const me = this.access.userId();
    const isVisible =
      job &&
      (this.access.canEdit(job.ownerUserId) ||
        job.steps.some(step => step.assigneeUserId === me));
    if (!job || !isVisible) throw AppException.notFound(M.JOB_NOT_FOUND);
    return job;
  }

  async create(input: CreateJobRequestDto): Promise<JobResponseDto> {
    await this.access.ensureContact(input.contactId);
    const ownerUserId = await this.access.ownerFor(input.ownerUserId);
    const template = input.checklistId
      ? await this.checklists.find(input.checklistId)
      : null;
    const source = input.steps?.length ? input.steps : (template?.steps ?? []);
    const assignees = new Set(
      (input.steps ?? []).flatMap(step =>
        step.assigneeUserId ? [step.assigneeUserId] : []
      )
    );
    for (const userId of assignees) await this.access.ensureMember(userId);
    const steps: JobStep[] = source.map(step => ({
      label: step.label.trim(),
      hint: step.hint?.trim() || null,
      assigneeUserId:
        'assigneeUserId' in step ? (step.assigneeUserId ?? null) : null,
      doneAt: null,
      doneByUserId: null,
      result: null,
    }));
    const job = await this.store.of(ServiceJob).create({
      title: input.title.trim(),
      contactId: input.contactId,
      checklistId: template?.id ?? null,
      ownerUserId,
      status: ServiceJobStatus.OPEN,
      dueAt: input.dueAt ? new Date(input.dueAt) : null,
      steps,
      needsConfirmation: input.needsConfirmation,
      doneAt: null,
      answeredAt: null,
      customerNote: null,
    });
    await this.audit.recordEvent({
      entityType: SD_AUDIT_JOB,
      entityId: job.id,
      action: AuditAction.CREATE,
    });
    const others = [...assignees].filter(id => id !== this.access.userId());
    if (others.length > 0) {
      await this.notifier.notify({
        userIds: others,
        title: M.NOTIFY_STEP,
        body: job.title,
        link: JOB_LINK(job.id),
      });
    }
    return this.get(job.id);
  }

  /** Tick or untick a step; the owner, a manager or the step's assignee. */
  async updateStep(
    id: string,
    index: number,
    input: StepUpdateRequestDto
  ): Promise<JobResponseDto> {
    const job = await this.findVisible(id);
    if (job.status !== ServiceJobStatus.OPEN) {
      throw AppException.conflict(M.JOB_NOT_OPEN);
    }
    const step = job.steps.at(index);
    if (!step || index < 0) throw AppException.notFound(M.STEP_NOT_FOUND);
    const me = this.access.userId();
    const canEdit = this.access.canEdit(job.ownerUserId);
    if (!canEdit && step.assigneeUserId !== me) {
      throw AppException.forbidden(M.NOT_YOURS);
    }
    const before = { steps: JSON.stringify(job.steps) };
    if (input.assigneeUserId !== undefined && canEdit) {
      await this.access.ensureMember(input.assigneeUserId);
      step.assigneeUserId = input.assigneeUserId;
    }
    step.doneAt = input.isDone ? new Date().toISOString() : null;
    step.doneByUserId = input.isDone ? me : null;
    step.result = input.isDone ? input.result?.trim() || null : null;
    job.steps = [...job.steps];
    await this.store.of(ServiceJob).save(job);
    const after = { id: job.id, steps: JSON.stringify(job.steps) };
    await this.audit.recordChanges(SD_AUDIT_JOB, before, after);
    return this.get(id);
  }

  /** All steps done: the customer is asked to confirm (25.17). */
  async finish(id: string): Promise<JobResponseDto> {
    const job = await this.findOwned(id);
    if (job.status !== ServiceJobStatus.OPEN) {
      throw AppException.conflict(M.JOB_NOT_OPEN);
    }
    if (job.steps.some(step => !step.doneAt)) {
      throw AppException.conflict(M.STEPS_LEFT);
    }
    job.doneAt = new Date();
    job.status = job.needsConfirmation
      ? ServiceJobStatus.DONE
      : ServiceJobStatus.CONFIRMED;
    await this.store.of(ServiceJob).save(job);
    await this.recordStatus(job, ServiceJobStatus.OPEN);
    return this.get(id);
  }

  async cancel(id: string): Promise<JobResponseDto> {
    const job = await this.findOwned(id);
    const before = { status: job.status };
    job.status = ServiceJobStatus.CANCELLED;
    await this.store.of(ServiceJob).save(job);
    await this.recordStatus(job, before.status);
    return this.get(id);
  }

  private async recordStatus(
    job: ServiceJob,
    previous: ServiceJobStatus
  ): Promise<void> {
    const after = { id: job.id, status: job.status };
    await this.audit.recordChanges(SD_AUDIT_JOB, { status: previous }, after);
  }

  private async findOwned(id: string): Promise<ServiceJob> {
    const job = await this.findVisible(id);
    if (!this.access.canEdit(job.ownerUserId)) {
      throw AppException.forbidden(M.NOT_YOURS);
    }
    return job;
  }

  private async toResponses(jobs: ServiceJob[]): Promise<JobResponseDto[]> {
    const users = await this.access.userNames(
      jobs.flatMap(job => [
        job.ownerUserId,
        ...job.steps.flatMap(step => [step.assigneeUserId, step.doneByUserId]),
      ])
    );
    const contacts = await this.access.contactNames(
      jobs.map(job => job.contactId)
    );
    const name = (id: string | null) => (id ? (users.get(id) ?? null) : null);
    return jobs.map(job => ({
      id: job.id,
      title: job.title,
      contactId: job.contactId,
      contactName: contacts.get(job.contactId) ?? null,
      ownerUserId: job.ownerUserId,
      ownerName: name(job.ownerUserId),
      status: job.status,
      dueAt: job.dueAt,
      needsConfirmation: job.needsConfirmation,
      doneAt: job.doneAt,
      answeredAt: job.answeredAt,
      customerNote: job.customerNote,
      stepsDone: job.steps.filter(step => step.doneAt).length,
      steps: job.steps.map((step, index) => ({
        index,
        label: step.label,
        hint: step.hint,
        assigneeUserId: step.assigneeUserId,
        assigneeName: name(step.assigneeUserId),
        doneAt: step.doneAt,
        doneByName: name(step.doneByUserId),
        result: step.result,
      })),
      canEdit: this.access.canEdit(job.ownerUserId),
      createdAt: job.createdAt,
    }));
  }
}
