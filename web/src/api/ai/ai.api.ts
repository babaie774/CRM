import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

/** AI tools (section 14, marketing add-on). */
export type AiInsightKind =
  | 'transcript'
  | 'call_summary'
  | 'call_quality'
  | 'message_draft'
  | 'report_answer';
export type AiReviewStatus = 'draft' | 'accepted' | 'edited' | 'rejected';
export type DraftPurpose = 'follow_up' | 'invite' | 'reminder';

export interface AiEvidence {
  label: string;
  value: string;
}

export interface QualityCriterion {
  key: string;
  label: string;
  weight: number;
}

export interface AiSettings {
  isEnabled: boolean;
  baseUrl: string | null;
  hasApiKey: boolean;
  chatModel: string | null;
  transcribeModel: string | null;
  qualityCriteria: QualityCriterion[];
}

export interface SaveAiSettingsInput {
  isEnabled: boolean;
  baseUrl: string | null;
  apiKey?: string | null;
  chatModel: string | null;
  transcribeModel: string | null;
  qualityCriteria: QualityCriterion[];
}

export type AiOutput = Record<string, unknown>;

export interface AiInsight {
  id: string;
  kind: AiInsightKind;
  subjectType: 'call' | 'lead' | 'deal' | 'report';
  subjectId: string | null;
  question: string | null;
  output: AiOutput;
  editedOutput: AiOutput | null;
  evidence: AiEvidence[];
  model: string;
  status: AiReviewStatus;
  reviewNote: string | null;
  reviewedByName: string | null;
  reviewedAt: string | null;
  createdByName: string | null;
  taskId: string | null;
  createdAt: string;
}

export interface AiScoredItem {
  id: string;
  title: string;
  ownerName: string | null;
  score: number;
  factors: AiEvidence[];
}

export interface ReviewInsightInput {
  id: string;
  status: Exclude<AiReviewStatus, 'draft'>;
  editedOutput?: AiOutput;
  note?: string;
}

export interface DraftInput {
  leadId?: string;
  dealId?: string;
  purpose: DraftPurpose;
  note?: string;
}

const AI_AREA = 'ai';
const TRANSCRIPT_PAGE_LIMIT = 20;

export const useAiSettingsQuery = () =>
  useTenantQuery([AI_AREA, 'settings'], () =>
    apiGet<AiSettings>('/ai/settings')
  );

export const useCallInsightsQuery = (callId: string) =>
  useTenantQuery([AI_AREA, 'call', callId], () =>
    apiGet<AiInsight[]>(`/ai/calls/${callId}`)
  );

export const useTranscriptSearchQuery = (search: string, page: number) =>
  useTenantQuery([AI_AREA, 'transcripts', search, page], () =>
    apiPage<AiInsight>('/ai/calls/transcripts', {
      search: search || undefined,
      page,
      limit: TRANSCRIPT_PAGE_LIMIT,
    })
  );

export const useLeadPriorityQuery = () =>
  useTenantQuery([AI_AREA, 'lead-priority'], () =>
    apiGet<AiScoredItem[]>('/ai/lead-priority')
  );

export const useDealRiskQuery = () =>
  useTenantQuery([AI_AREA, 'deal-risk'], () =>
    apiGet<AiScoredItem[]>('/ai/deal-risk')
  );

const useAiMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [AI_AREA]),
  });
};

export const useSaveAiSettingsMutation = () =>
  useAiMutation((input: SaveAiSettingsInput) =>
    apiSend<AiSettings>('PUT', '/ai/settings', input)
  );

export const useCallAiMutation = () =>
  useAiMutation(
    (input: { callId: string; step: 'transcript' | 'summary' | 'quality' }) =>
      apiSend<AiInsight>('POST', `/ai/calls/${input.callId}/${input.step}`)
  );

export const useReviewInsightMutation = () =>
  useAiMutation((input: ReviewInsightInput) => {
    const { id, ...body } = input;
    return apiSend<AiInsight>('PUT', `/ai/insights/${id}/review`, body);
  });

export const useInsightTaskMutation = () =>
  useAiMutation((id: string) =>
    apiSend<{ taskId: string }>('POST', `/ai/insights/${id}/task`)
  );

export const useDraftMessageMutation = () =>
  useAiMutation((input: DraftInput) =>
    apiSend<AiInsight>('POST', '/ai/drafts', input)
  );

export const useAskReportMutation = () =>
  useAiMutation((input: { question: string; from?: string; to?: string }) =>
    apiSend<AiInsight>('POST', '/ai/questions', input)
  );
