import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { RoleType } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { AI_MESSAGES as M } from '../../domain/constant';
import { AiInsight } from '../../domain/entity';
import {
  AiInsightKind,
  AiReviewStatus,
  AiSubjectType,
} from '../../domain/enum';
import {
  AI_INSIGHT_REPOSITORY_TOKEN,
  AiInsightRepositoryPort,
  AiOutput,
  Evidence,
} from '../../domain/interface';
import { mainText } from '../../domain/util';
import { AiInsightResponseDto, ReviewInsightRequestDto } from '../dto';

export interface NewInsight {
  kind: AiInsightKind;
  subjectType: AiSubjectType;
  subjectId: string | null;
  output: AiOutput;
  evidence: Evidence[];
  model: string;
  question?: string;
}

/** Stores AI outputs and a person's review of them (14.09). */
@Injectable()
export class AiInsightService {
  constructor(
    @Inject(AI_INSIGHT_REPOSITORY_TOKEN)
    private readonly insights: AiInsightRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly context: RequestContextService
  ) {}

  isManager(): boolean {
    return TENANT_WIDE_ROLES.includes(this.context.getActor().role as RoleType);
  }

  /** Agents only reach their own rows. */
  ownerFilter(): string | undefined {
    return this.isManager() ? undefined : this.userId();
  }

  userId(): string {
    return this.context.getUserId();
  }

  async record(input: NewInsight): Promise<AiInsightResponseDto> {
    const row = await this.insights.create({
      ...input,
      question: input.question ?? null,
      searchText: mainText(input.output),
      status: AiReviewStatus.DRAFT,
      createdByUserId: this.userId(),
    });
    return this.toResponse(row);
  }

  async get(id: string): Promise<AiInsight> {
    const row = await this.insights.findById(id);
    const owner = this.ownerFilter();
    if (!row || (owner && row.createdByUserId !== owner)) {
      throw AppException.notFound(M.INSIGHT_NOT_FOUND);
    }
    return row;
  }

  latest(
    kind: AiInsightKind,
    type: AiSubjectType,
    id: string
  ): Promise<AiInsight | null> {
    return this.insights.findLatest(kind, type, id);
  }

  async forSubject(
    type: AiSubjectType,
    id: string
  ): Promise<AiInsightResponseDto[]> {
    return this.toResponses(await this.insights.findForSubject(type, id));
  }

  async search(
    text: string | undefined,
    page: PageRequest
  ): Promise<Page<AiInsightResponseDto>> {
    const found = await this.insights.search(
      {
        kind: AiInsightKind.TRANSCRIPT,
        text: text?.trim() || undefined,
        createdByUserId: this.ownerFilter(),
      },
      page
    );
    return { ...found, items: await this.toResponses(found.items) };
  }

  async review(
    id: string,
    body: ReviewInsightRequestDto
  ): Promise<AiInsightResponseDto> {
    const row = await this.get(id);
    if (!this.isManager() && row.createdByUserId !== this.userId()) {
      throw AppException.forbidden(M.REVIEW_NOT_ALLOWED);
    }
    if (body.status === AiReviewStatus.EDITED && !body.editedOutput) {
      throw AppException.badRequest(M.EDIT_REQUIRED);
    }
    row.status = body.status;
    row.editedOutput =
      body.status === AiReviewStatus.EDITED
        ? (body.editedOutput ?? null)
        : null;
    row.reviewNote = body.note?.trim() || null;
    row.reviewedByUserId = this.userId();
    row.reviewedAt = new Date();
    if (row.editedOutput) row.searchText = mainText(row.editedOutput);
    return this.toResponse(await this.insights.save(row));
  }

  save(row: AiInsight): Promise<AiInsight> {
    return this.insights.save(row);
  }

  async toResponse(row: AiInsight): Promise<AiInsightResponseDto> {
    const [response] = await this.toResponses([row]);
    return response;
  }

  private async toResponses(
    rows: AiInsight[]
  ): Promise<AiInsightResponseDto[]> {
    const names = await this.users.findNames(
      rows.flatMap(row =>
        [row.createdByUserId, row.reviewedByUserId].filter((id): id is string =>
          Boolean(id)
        )
      )
    );
    return rows.map(row => ({
      id: row.id,
      kind: row.kind,
      subjectType: row.subjectType,
      subjectId: row.subjectId,
      question: row.question,
      output: row.output,
      editedOutput: row.editedOutput,
      evidence: row.evidence,
      model: row.model,
      status: row.status,
      reviewNote: row.reviewNote,
      reviewedByName: row.reviewedByUserId
        ? (names.get(row.reviewedByUserId) ?? null)
        : null,
      reviewedAt: row.reviewedAt,
      createdByName: names.get(row.createdByUserId) ?? null,
      taskId: row.taskId,
      createdAt: row.createdAt,
    }));
  }
}
