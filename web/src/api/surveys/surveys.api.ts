import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

/** Satisfaction survey sent by SMS after a service (20.11). */
export type SurveyTrigger =
  'invoice_paid' | 'visit_closed' | 'ticket_closed' | 'appointment_attended';

export interface SurveySettings {
  afterInvoicePaid: boolean;
  afterVisitClosed: boolean;
  afterTicketClosed: boolean;
  afterAppointmentAttended: boolean;
  messageText: string;
}

export interface SurveySummary {
  sent: number;
  answered: number;
  averageScore: number | null;
  /** Answers per score, 1 to 5. */
  scoreCounts: number[];
  byTrigger: {
    trigger: SurveyTrigger;
    answered: number;
    averageScore: number | null;
  }[];
}

export interface SurveyAnswer {
  id: string;
  trigger: SurveyTrigger;
  relatedId: string;
  contactId: string;
  contactName: string | null;
  score: number;
  comment: string | null;
  sentAt: string;
  answeredAt: string;
}

export interface PublicSurvey {
  businessName: string;
  trigger: SurveyTrigger;
  isAnswered: boolean;
  score: number | null;
}

export const SURVEY_AREA = 'surveys';

export const useSurveySettingsQuery = () =>
  useTenantQuery([SURVEY_AREA, 'settings'], () =>
    apiGet<SurveySettings>('/surveys/settings')
  );

export const useSurveySummaryQuery = (days: number) =>
  useTenantQuery([SURVEY_AREA, 'summary', days], () =>
    apiGet<SurveySummary>('/surveys/summary', { days })
  );

export const useSurveyAnswersQuery = (page: number) =>
  useTenantQuery([SURVEY_AREA, 'answers', page], () =>
    apiPage<SurveyAnswer>('/surveys/answers', { page, limit: 20 })
  );

export const useSaveSurveySettingsMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: SurveySettings) =>
      apiSend<SurveySettings>('PUT', '/surveys/settings', body),
    onSuccess: () => invalidateAreas(client, [SURVEY_AREA]),
  });
};

/** The customer's page from the SMS link: no sign-in. */
export const usePublicSurveyQuery = (token: string) =>
  useQuery({
    queryKey: ['public-survey', token],
    queryFn: () => apiGet<PublicSurvey>(`/public/surveys/${token}`),
    retry: false,
  });

export const useAnswerSurveyMutation = (token: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: { score: number; comment: string | null }) =>
      apiSend<PublicSurvey>('POST', `/public/surveys/${token}`, body),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: ['public-survey', token] }),
  });
};
