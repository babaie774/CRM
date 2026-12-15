import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { PortalNoticeKind } from '@modules/portal/domain/constant';
import {
  PORTAL_NOTICE_PORT,
  PortalNoticePort,
} from '@modules/portal/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { EDUCATION_MESSAGES } from '../../domain/constant';
import { StudyPlan } from '../../domain/entity';
import { ChangeRequestStatus, PlanStatus } from '../../domain/enum';
import {
  STUDENT_RECORD_REPOSITORY_TOKEN,
  STUDY_PLAN_REPOSITORY_TOKEN,
  StudentRecordRepositoryPort,
  StudyPlanRepositoryPort,
} from '../../domain/interface';
import { isSaturday } from '../../domain/util';
import {
  AnswerChangeRequestDto,
  ChangeRequestResponseDto,
  CreatePlanRequestDto,
  PlanContentRequestDto,
  PlanListQueryRequestDto,
  PublishPlanRequestDto,
  RequestListQueryRequestDto,
  ReviewPlanRequestDto,
  StudyPlanResponseDto,
} from '../dto';

import { CaseAccessService } from './case-access.service';
import { EducationSettingsService } from './education-settings.service';

const PORTAL_EDUCATION_LINK = '/portal/education';

/**
 * Weekly study plans: draft, manager review (25.19), publishing now or at a
 * set time (25.28), new versions instead of edits (22.05), and the
 * students' change requests (22.13).
 */
@Injectable()
export class StudyPlanService {
  constructor(
    @Inject(STUDY_PLAN_REPOSITORY_TOKEN)
    private readonly plans: StudyPlanRepositoryPort,
    private readonly settings: EducationSettingsService,
    private readonly access: CaseAccessService,
    @Inject(STUDENT_RECORD_REPOSITORY_TOKEN)
    private readonly records: StudentRecordRepositoryPort,
    @Inject(PORTAL_NOTICE_PORT) private readonly notices: PortalNoticePort
  ) {}

  async list(
    query: PlanListQueryRequestDto
  ): Promise<Page<StudyPlanResponseDto>> {
    if (query.contactId) await this.access.assertStudent(query.contactId);
    const page = await this.plans.findPage(
      {
        contactId: query.contactId,
        status: query.status,
        contactIds: query.contactId
          ? undefined
          : await this.access.myContactIds(),
      },
      query.toPageRequest()
    );
    return { ...page, items: await this.toResponses(page.items) };
  }

  async get(id: string): Promise<StudyPlanResponseDto> {
    return this.toResponse(await this.getPlan(id));
  }

  async create(body: CreatePlanRequestDto): Promise<StudyPlanResponseDto> {
    await this.access.assertStudent(body.contactId);
    if (body.caseId) {
      const row = await this.access.getCase(body.caseId);
      if (row.contactId !== body.contactId) {
        throw AppException.badRequest(EDUCATION_MESSAGES.PLAN_CASE_INVALID);
      }
    }
    const plan = await this.plans.create({
      contactId: body.contactId,
      caseId: body.caseId ?? null,
      createdByUserId: this.access.userId(),
      ...this.contentOf(body),
    });
    return this.toResponse(plan);
  }

  async update(
    id: string,
    body: PlanContentRequestDto
  ): Promise<StudyPlanResponseDto> {
    const plan = await this.getPlan(id);
    if (plan.status !== PlanStatus.DRAFT) {
      throw AppException.badRequest(EDUCATION_MESSAGES.PLAN_NOT_EDITABLE);
    }
    return this.toResponse(
      await this.plans.save(Object.assign(plan, this.contentOf(body)))
    );
  }

  /** Sends a draft to a manager; publishAt is kept for when it is approved. */
  async submit(
    id: string,
    body: PublishPlanRequestDto
  ): Promise<StudyPlanResponseDto> {
    const plan = await this.getPlan(id);
    if (plan.status !== PlanStatus.DRAFT) {
      throw AppException.badRequest(EDUCATION_MESSAGES.PLAN_NOT_EDITABLE);
    }
    plan.status = PlanStatus.IN_REVIEW;
    plan.publishAt = body.publishAt ? new Date(body.publishAt) : null;
    return this.toResponse(await this.plans.save(plan));
  }

  /** Managers only: approve and publish, or send back with a note. */
  async review(
    id: string,
    body: ReviewPlanRequestDto
  ): Promise<StudyPlanResponseDto> {
    const plan = await this.getPlan(id);
    if (plan.status !== PlanStatus.IN_REVIEW) {
      throw AppException.badRequest(EDUCATION_MESSAGES.PLAN_NOT_IN_REVIEW);
    }
    plan.reviewNote = body.note?.trim() || null;
    plan.reviewedByUserId = this.access.userId();
    plan.reviewedAt = new Date();
    if (!body.isApproved) {
      plan.status = PlanStatus.DRAFT;
      return this.toResponse(await this.plans.save(plan));
    }
    return this.toResponse(await this.publishPlan(plan));
  }

  async publish(
    id: string,
    body: PublishPlanRequestDto
  ): Promise<StudyPlanResponseDto> {
    const plan = await this.getPlan(id);
    if (plan.status !== PlanStatus.DRAFT) {
      throw AppException.badRequest(EDUCATION_MESSAGES.PLAN_NOT_EDITABLE);
    }
    const settings = await this.settings.load();
    if (settings.isPlanReviewRequired && !this.access.isManager()) {
      throw AppException.badRequest(EDUCATION_MESSAGES.PLAN_REVIEW_REQUIRED);
    }
    plan.publishAt = body.publishAt ? new Date(body.publishAt) : null;
    return this.toResponse(await this.publishPlan(plan));
  }

  /** A draft copy of a published plan; publishing it replaces the old one. */
  async newVersion(id: string): Promise<StudyPlanResponseDto> {
    const plan = await this.getPlan(id);
    if (plan.status !== PlanStatus.PUBLISHED) {
      throw AppException.badRequest(EDUCATION_MESSAGES.PLAN_NOT_PUBLISHED);
    }
    const copy = await this.plans.create({
      contactId: plan.contactId,
      caseId: plan.caseId,
      title: plan.title,
      weekStart: plan.weekStart,
      items: plan.items.map(item => ({ ...item })),
      note: plan.note,
      version: plan.version + 1,
      previousId: plan.id,
      createdByUserId: this.access.userId(),
    });
    return this.toResponse(copy);
  }

  private async publishPlan(plan: StudyPlan): Promise<StudyPlan> {
    plan.status = PlanStatus.PUBLISHED;
    plan.publishedAt = new Date();
    plan.seenAt = null;
    plan.acknowledgedAt = null;
    const saved = await this.plans.save(plan);
    await this.plans.supersede(saved);
    await this.notifyPortal(
      saved.contactId,
      PortalNoticeKind.NEW_PLAN,
      EDUCATION_MESSAGES.PORTAL_NEW_PLAN_TITLE,
      saved.title
    );
    return saved;
  }

  /** The student and their parents see it in the portal (21.08). */
  private async notifyPortal(
    studentContactId: string,
    kind: PortalNoticeKind,
    title: string,
    body: string
  ): Promise<void> {
    const guardians = await this.records.listGuardians({ studentContactId });
    await this.notices.notify({
      contactIds: [
        studentContactId,
        ...guardians.map(link => link.parentContactId),
      ],
      kind,
      title,
      body,
      link: PORTAL_EDUCATION_LINK,
    });
  }

  async requests(
    query: RequestListQueryRequestDto
  ): Promise<ChangeRequestResponseDto[]> {
    const rows = await this.plans.findRequests({
      status: query.status,
      contactIds: await this.access.myContactIds(),
    });
    const contactName = await this.access.contactNames(
      rows.map(row => row.contactId)
    );
    return rows.map(row =>
      ChangeRequestResponseDto.fromEntity(row, contactName(row.contactId))
    );
  }

  async answer(
    id: string,
    body: AnswerChangeRequestDto
  ): Promise<ChangeRequestResponseDto> {
    const row = await this.plans.findRequest(id);
    if (!row) throw AppException.notFound(EDUCATION_MESSAGES.REQUEST_NOT_FOUND);
    await this.access.assertStudent(row.contactId);
    if (row.status !== ChangeRequestStatus.OPEN) {
      throw AppException.badRequest(EDUCATION_MESSAGES.REQUEST_CLOSED);
    }
    const saved = await this.plans.saveRequest({
      id: row.id,
      status: body.status,
      answer: body.answer.trim(),
      answeredByUserId: this.access.userId(),
      answeredAt: new Date(),
    });
    await this.notifyPortal(
      saved.contactId,
      PortalNoticeKind.REPLY,
      EDUCATION_MESSAGES.PORTAL_REPLY_TITLE,
      saved.answer ?? ''
    );
    const contactName = await this.access.contactNames([saved.contactId]);
    return ChangeRequestResponseDto.fromEntity(
      saved,
      contactName(saved.contactId)
    );
  }

  private contentOf(body: PlanContentRequestDto) {
    if (!isSaturday(body.weekStart)) {
      throw AppException.badRequest(EDUCATION_MESSAGES.WEEK_START_INVALID);
    }
    return {
      title: body.title.trim(),
      weekStart: body.weekStart,
      items: body.items.map(item => ({
        day: item.day,
        subject: item.subject.trim(),
        activity: item.activity.trim(),
        minutes: item.minutes,
      })),
      note: body.note?.trim() || null,
    };
  }

  private async getPlan(id: string): Promise<StudyPlan> {
    const plan = await this.plans.findById(id);
    if (!plan) throw AppException.notFound(EDUCATION_MESSAGES.PLAN_NOT_FOUND);
    const mine = await this.access.myContactIds();
    if (mine && !mine.includes(plan.contactId)) {
      throw AppException.notFound(EDUCATION_MESSAGES.PLAN_NOT_FOUND);
    }
    return plan;
  }

  private async toResponses(
    rows: StudyPlan[]
  ): Promise<StudyPlanResponseDto[]> {
    const [contactName, userName] = await Promise.all([
      this.access.contactNames(rows.map(row => row.contactId)),
      this.access.userNames(
        rows.flatMap(row => [row.createdByUserId, row.reviewedByUserId])
      ),
    ]);
    return rows.map(row =>
      StudyPlanResponseDto.fromPlan(row, contactName(row.contactId), userName)
    );
  }

  private async toResponse(row: StudyPlan): Promise<StudyPlanResponseDto> {
    return (await this.toResponses([row]))[0];
  }
}
