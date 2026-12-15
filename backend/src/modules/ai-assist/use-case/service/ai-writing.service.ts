import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import {
  AI_MESSAGES as M,
  AI_PROMPTS,
  DEFAULT_REPORT_DAYS,
  MAX_REPORT_DAYS,
  MS_IN_DAY,
  RECENT_ACTIVITY_LIMIT,
} from '../../domain/constant';
import { AiInsightKind, AiSubjectType, DraftPurpose } from '../../domain/enum';
import {
  AI_CONTEXT_READER_TOKEN,
  AI_MODEL_PORT,
  AiContextReaderPort,
  AiModelPort,
  DateRange,
  SubjectContext,
} from '../../domain/interface';
import { evidenceOf, toAnswer, toDraft } from '../../domain/util';
import {
  AiInsightResponseDto,
  DraftRequestDto,
  ReportQuestionRequestDto,
} from '../dto';

import { AiInsightService } from './ai-insight.service';
import { AiSettingsService } from './ai-settings.service';

const PURPOSES: Record<DraftPurpose, string> = {
  [DraftPurpose.FOLLOW_UP]: M.PURPOSE_FOLLOW_UP,
  [DraftPurpose.INVITE]: M.PURPOSE_INVITE,
  [DraftPurpose.REMINDER]: M.PURPOSE_REMINDER,
};

/** A message draft for a lead or deal (14.07) and answers about the figures (14.08). */
@Injectable()
export class AiWritingService {
  constructor(
    @Inject(AI_CONTEXT_READER_TOKEN)
    private readonly reader: AiContextReaderPort,
    @Inject(AI_MODEL_PORT) private readonly model: AiModelPort,
    private readonly settings: AiSettingsService,
    private readonly insights: AiInsightService
  ) {}

  async draft(body: DraftRequestDto): Promise<AiInsightResponseDto> {
    const { subject, type } = await this.subject(body);
    const activity = await this.reader.recentActivity(
      subject.contactId,
      RECENT_ACTIVITY_LIMIT
    );
    const facts = [
      { label: M.E_PURPOSE, value: PURPOSES[body.purpose] },
      ...subject.facts,
      ...activity.map(value => ({ label: M.E_ACTIVITY, value })),
      ...(body.note ? [{ label: M.E_NOTE, value: body.note }] : []),
    ];
    const endpoint = await this.settings.chatEndpoint();
    const result = await this.model.chatJson(
      endpoint,
      AI_PROMPTS.MESSAGE_DRAFT,
      JSON.stringify({ facts })
    );
    return this.insights.record({
      kind: AiInsightKind.MESSAGE_DRAFT,
      subjectType: type,
      subjectId: subject.id,
      output: toDraft(result.data),
      evidence: evidenceOf(result.data),
      model: result.model,
    });
  }

  async ask(body: ReportQuestionRequestDto): Promise<AiInsightResponseDto> {
    const current = this.range(body);
    const span = current.to.getTime() - current.from.getTime();
    const previous = {
      from: new Date(current.from.getTime() - span),
      to: current.from,
    };
    const rows = await this.reader.metrics(current, previous);
    const endpoint = await this.settings.chatEndpoint();
    const result = await this.model.chatJson(
      endpoint,
      AI_PROMPTS.REPORT_ANSWER,
      JSON.stringify({
        question: body.question,
        period: current,
        previousPeriod: previous,
        rows,
      })
    );
    return this.insights.record({
      kind: AiInsightKind.REPORT_ANSWER,
      subjectType: AiSubjectType.REPORT,
      subjectId: null,
      question: body.question.trim(),
      output: { ...toAnswer(result.data), rows },
      evidence: evidenceOf(result.data),
      model: result.model,
    });
  }

  private range(body: ReportQuestionRequestDto): DateRange {
    const to = body.to ? new Date(body.to) : new Date();
    const from = body.from
      ? new Date(body.from)
      : new Date(to.getTime() - DEFAULT_REPORT_DAYS * MS_IN_DAY);
    const span = to.getTime() - from.getTime();
    if (span <= 0 || span > MAX_REPORT_DAYS * MS_IN_DAY) {
      throw AppException.badRequest(M.RANGE_INVALID);
    }
    return { from, to };
  }

  private async subject(
    body: DraftRequestDto
  ): Promise<{ subject: SubjectContext; type: AiSubjectType }> {
    const owner = this.insights.ownerFilter();
    if (body.leadId) {
      const lead = await this.reader.lead(body.leadId, owner);
      if (!lead) throw AppException.notFound(M.LEAD_NOT_FOUND);
      return { subject: lead, type: AiSubjectType.LEAD };
    }
    if (body.dealId) {
      const deal = await this.reader.deal(body.dealId, owner);
      if (!deal) throw AppException.notFound(M.DEAL_NOT_FOUND);
      return { subject: deal, type: AiSubjectType.DEAL };
    }
    throw AppException.badRequest(M.SUBJECT_REQUIRED);
  }
}
