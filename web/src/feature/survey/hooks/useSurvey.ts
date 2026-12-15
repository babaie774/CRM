'use client';

import { useState } from 'react';

import {
  useAnswerSurveyMutation,
  usePublicSurveyQuery,
  useSaveSurveySettingsMutation,
  useSurveyAnswersQuery,
  useSurveySettingsQuery,
  useSurveySummaryQuery,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

const DEFAULT_DAYS = 30;

/** When the SMS goes out and what it says (20.11). */
export function useSurveySettings() {
  const settings = useSurveySettingsQuery();
  return {
    settings: settings.data ?? null,
    isLoading: settings.isPending,
    hasError: settings.isError,
    save: mutationState(useSaveSurveySettingsMutation()),
  };
}

export type SurveySettingsState = ReturnType<typeof useSurveySettings>;

/** Scores and comments that came back. */
export function useSurveyReport() {
  const [days, setDays] = useState(DEFAULT_DAYS);
  const [page, setPage] = useState(1);
  const summary = useSurveySummaryQuery(days);
  const answers = useSurveyAnswersQuery(page);
  return {
    days,
    setDays,
    page,
    setPage,
    summary: summary.data ?? null,
    answers: answers.data?.items ?? [],
    total: answers.data?.total ?? 0,
    isLoading: summary.isPending || answers.isPending,
    hasError: summary.isError || answers.isError,
  };
}

/** The customer's page from the SMS link. */
export function usePublicSurvey(token: string) {
  const survey = usePublicSurveyQuery(token);
  return {
    survey: survey.data ?? null,
    isLoading: survey.isPending,
    hasError: survey.isError,
    answer: mutationState(useAnswerSurveyMutation(token)),
  };
}

export type { SurveySettings } from '@/api';
