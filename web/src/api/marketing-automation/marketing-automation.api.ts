import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

/** Marketing add-on: workflows, follow-up sequences, smart groups, campaign SMS. */
export type RuleEntityType = 'lead' | 'deal' | 'contact';
export type RuleEvent = 'created' | 'updated';
export type ConditionOperator =
  | 'equals'
  | 'not_equals'
  | 'contains'
  | 'at_least'
  | 'at_most'
  | 'is_set'
  | 'is_empty';
export type RuleActionType =
  'create_task' | 'notify' | 'send_sms' | 'assign_lead' | 'enroll_sequence';

export interface RuleCondition {
  field: string;
  operator: ConditionOperator;
  value: string | null;
}

export interface RuleAction {
  type: RuleActionType;
  text?: string | null;
  userId?: string | null;
  dueInHours?: number | null;
  templateId?: string | null;
  sequenceId?: string | null;
}

export interface Workflow {
  id: string;
  name: string;
  entityType: RuleEntityType;
  event: RuleEvent;
  watchField: string | null;
  conditions: RuleCondition[];
  actions: RuleAction[];
  elseActions: RuleAction[];
  delayMinutes: number;
  isActive: boolean;
  runCount: number;
  lastRunAt: string | null;
}

export type SaveWorkflowInput = Omit<Workflow, 'id' | 'runCount' | 'lastRunAt'>;

export interface WorkflowTestResult {
  passed: boolean;
  conditions: (RuleCondition & {
    expected: string | null;
    actual: string | null;
    passed: boolean;
  })[];
  actions: RuleAction[];
}

export interface SequenceStep extends RuleAction {
  delayHours: number;
}

export interface Sequence {
  id: string;
  name: string;
  steps: SequenceStep[];
  stopOnReply: boolean;
  isActive: boolean;
  enrollments: { active: number; completed: number; stopped: number };
}

export type SaveSequenceInput = Omit<Sequence, 'id' | 'enrollments'>;

export type EnrollmentStatus = 'active' | 'completed' | 'stopped';

export interface Enrollment {
  id: string;
  contactId: string;
  contactName: string | null;
  stepIndex: number;
  nextRunAt: string | null;
  status: EnrollmentStatus;
  stopReason: 'replied' | 'manual' | 'no_contact' | 'sequence_off' | null;
  createdAt: string;
}

export type SegmentField =
  | 'city'
  | 'lifecycle_stage'
  | 'source'
  | 'tag'
  | 'owner'
  | 'no_purchase_days'
  | 'created_within_days';

export interface SegmentCondition {
  field: SegmentField;
  value: string;
}

export interface Segment {
  id: string;
  name: string;
  conditions: SegmentCondition[];
  size: number;
}

export interface SegmentPreview {
  size: number;
  sample: { id: string; name: string }[];
}

export type CampaignMessageStatus =
  'scheduled' | 'sending' | 'sent' | 'cancelled';

export interface VariantStats {
  recipients: number;
  sent: number;
  replied: number;
  converted: number;
}

export interface CampaignMessage {
  id: string;
  name: string;
  campaignId: string | null;
  segmentId: string;
  templateId: string;
  variantTemplateId: string | null;
  variantPercent: number;
  scheduledAt: string;
  status: CampaignMessageStatus;
  sentAt: string | null;
  variantA: VariantStats;
  variantB: VariantStats | null;
}

export interface ScheduleMessageInput {
  name: string;
  campaignId: string | null;
  segmentId: string;
  templateId: string;
  variantTemplateId: string | null;
  variantPercent: number;
  scheduledAt: string;
}

const AUTOMATION_AREA = 'marketing-automation';

export const useWorkflowsQuery = () =>
  useTenantQuery([AUTOMATION_AREA, 'workflows'], () =>
    apiGet<Workflow[]>('/marketing-workflows')
  );

export const useSequencesQuery = () =>
  useTenantQuery([AUTOMATION_AREA, 'sequences'], () =>
    apiGet<Sequence[]>('/follow-up-sequences')
  );

export const useEnrollmentsQuery = (sequenceId: string, page: number) =>
  useTenantQuery([AUTOMATION_AREA, 'enrollments', sequenceId, page], () =>
    sequenceId
      ? apiPage<Enrollment>(`/follow-up-sequences/${sequenceId}/enrollments`, {
          page,
        })
      : Promise.resolve(null)
  );

export const useSegmentsQuery = () =>
  useTenantQuery([AUTOMATION_AREA, 'segments'], () =>
    apiGet<Segment[]>('/contact-segments')
  );

export const useCampaignMessagesQuery = (page: number) =>
  useTenantQuery([AUTOMATION_AREA, 'messages', page], () =>
    apiPage<CampaignMessage>('/campaign-messages', { page })
  );

const useAutomationMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [AUTOMATION_AREA]),
  });
};

const saveAt = <T>(path: string, input: { id?: string }) => {
  const { id, ...body } = input;
  return id
    ? apiSend<T>('PUT', `${path}/${id}`, body)
    : apiSend<T>('POST', path, body);
};

export const useSaveWorkflowMutation = () =>
  useAutomationMutation((input: SaveWorkflowInput & { id?: string }) =>
    saveAt<Workflow>('/marketing-workflows', input)
  );

export const useDeleteWorkflowMutation = () =>
  useAutomationMutation((id: string) =>
    apiSend<null>('DELETE', `/marketing-workflows/${id}`)
  );

/** A dry run: changes nothing, so no cache refresh. */
export const useTestWorkflowMutation = () =>
  useMutation({
    mutationFn: (input: { id: string; entityId: string }) =>
      apiSend<WorkflowTestResult>(
        'POST',
        `/marketing-workflows/${input.id}/test`,
        { entityId: input.entityId }
      ),
  });

export const useSaveSequenceMutation = () =>
  useAutomationMutation((input: SaveSequenceInput & { id?: string }) =>
    saveAt<Sequence>('/follow-up-sequences', input)
  );

export const useDeleteSequenceMutation = () =>
  useAutomationMutation((id: string) =>
    apiSend<null>('DELETE', `/follow-up-sequences/${id}`)
  );

export const useEnrollContactsMutation = () =>
  useAutomationMutation((input: { sequenceId: string; contactIds: string[] }) =>
    apiSend<{ added: number; skipped: number }>(
      'POST',
      `/follow-up-sequences/${input.sequenceId}/enrollments`,
      { contactIds: input.contactIds }
    )
  );

export const useStopEnrollmentMutation = () =>
  useAutomationMutation((input: { sequenceId: string; enrollmentId: string }) =>
    apiSend<null>(
      'POST',
      `/follow-up-sequences/${input.sequenceId}/enrollments/${input.enrollmentId}/stop`
    )
  );

export const useSaveSegmentMutation = () =>
  useAutomationMutation(
    (input: { id?: string; name: string; conditions: SegmentCondition[] }) =>
      saveAt<Segment>('/contact-segments', input)
  );

export const useDeleteSegmentMutation = () =>
  useAutomationMutation((id: string) =>
    apiSend<null>('DELETE', `/contact-segments/${id}`)
  );

export const usePreviewSegmentMutation = () =>
  useMutation({
    mutationFn: (conditions: SegmentCondition[]) =>
      apiSend<SegmentPreview>('POST', '/contact-segments/preview', {
        conditions,
      }),
  });

export const useScheduleMessageMutation = () =>
  useAutomationMutation((input: ScheduleMessageInput) =>
    apiSend<CampaignMessage>('POST', '/campaign-messages', input)
  );

export const useCancelMessageMutation = () =>
  useAutomationMutation((id: string) =>
    apiSend<CampaignMessage>('POST', `/campaign-messages/${id}/cancel`)
  );
