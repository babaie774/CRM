import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import {
  AI_MESSAGES as M,
  AI_PROMPTS,
  MAX_TRANSCRIPT_CHARS,
} from '../../domain/constant';
import { AiInsightKind, AiSubjectType } from '../../domain/enum';
import {
  AI_CONTEXT_READER_TOKEN,
  AI_MODEL_PORT,
  AiContextReaderPort,
  AiModelPort,
  CallContext,
} from '../../domain/interface';
import { evidenceOf, text, toQuality, toSummary } from '../../domain/util';
import { AiInsightResponseDto } from '../dto';

import { AiInsightService } from './ai-insight.service';
import { AiSettingsService } from './ai-settings.service';

/** Transcript, summary with next step, and quality review of a call (14.01–14.04). */
@Injectable()
export class AiCallService {
  constructor(
    @Inject(AI_CONTEXT_READER_TOKEN)
    private readonly reader: AiContextReaderPort,
    @Inject(AI_MODEL_PORT) private readonly model: AiModelPort,
    private readonly settings: AiSettingsService,
    private readonly insights: AiInsightService
  ) {}

  async list(callId: string): Promise<AiInsightResponseDto[]> {
    await this.call(callId);
    return this.insights.forSubject(AiSubjectType.CALL, callId);
  }

  async transcribe(callId: string): Promise<AiInsightResponseDto> {
    const call = await this.call(callId);
    if (!call.recordingUrl) throw AppException.badRequest(M.NO_RECORDING);
    const endpoint = await this.settings.transcribeEndpoint();
    const transcript = await this.model.transcribe(endpoint, call.recordingUrl);
    if (!transcript) throw AppException.badRequest(M.MODEL_FAILED);
    return this.insights.record({
      kind: AiInsightKind.TRANSCRIPT,
      subjectType: AiSubjectType.CALL,
      subjectId: call.id,
      output: { transcript: transcript.slice(0, MAX_TRANSCRIPT_CHARS) },
      evidence: [],
      model: endpoint.model,
    });
  }

  async summarize(callId: string): Promise<AiInsightResponseDto> {
    const transcript = await this.transcript(callId);
    const endpoint = await this.settings.chatEndpoint();
    const result = await this.model.chatJson(
      endpoint,
      AI_PROMPTS.CALL_SUMMARY,
      transcript
    );
    return this.insights.record({
      kind: AiInsightKind.CALL_SUMMARY,
      subjectType: AiSubjectType.CALL,
      subjectId: callId,
      output: toSummary(result.data),
      evidence: evidenceOf(result.data),
      model: result.model,
    });
  }

  async review(callId: string): Promise<AiInsightResponseDto> {
    const transcript = await this.transcript(callId);
    const criteria = await this.settings.criteria();
    const endpoint = await this.settings.chatEndpoint();
    const result = await this.model.chatJson(
      endpoint,
      AI_PROMPTS.CALL_QUALITY,
      JSON.stringify({ criteria, transcript })
    );
    const quality = toQuality(result.data, criteria);
    return this.insights.record({
      kind: AiInsightKind.CALL_QUALITY,
      subjectType: AiSubjectType.CALL,
      subjectId: callId,
      output: quality.output,
      evidence: quality.evidence,
      model: result.model,
    });
  }

  /** The newest transcript, with a person's correction when there is one. */
  private async transcript(callId: string): Promise<string> {
    await this.call(callId);
    const row = await this.insights.latest(
      AiInsightKind.TRANSCRIPT,
      AiSubjectType.CALL,
      callId
    );
    const value = text(
      (row?.editedOutput ?? row?.output)?.transcript,
      MAX_TRANSCRIPT_CHARS
    );
    if (!value) throw AppException.badRequest(M.NO_TRANSCRIPT);
    return value;
  }

  private async call(callId: string): Promise<CallContext> {
    const call = await this.reader.call(callId, this.insights.ownerFilter());
    if (!call) throw AppException.notFound(M.CALL_NOT_FOUND);
    return call;
  }
}
