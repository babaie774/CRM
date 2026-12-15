import {
  Page,
  PageRequest,
  TenantStorePort,
} from '@modules/base/repository/domain/interface';

import { SurveyTrigger } from '../constant';
import { SurveyRequest, SurveySettings } from '../entity';

export type SurveyStorePort = TenantStorePort;
export const SURVEY_STORE_PORT = Symbol('SURVEY_STORE_PORT');

export interface SurveyCandidate {
  relatedId: string;
  contactId: string;
}

export interface SurveyScoreCount {
  trigger: SurveyTrigger;
  score: number;
  count: number;
}

/** Answers of the caller's organization, for the report (20.11). */
export interface SurveyReportRepositoryPort {
  countScores(from: Date): Promise<SurveyScoreCount[]>;
  countSent(from: Date): Promise<number>;
  /** Answered surveys, newest answer first. */
  findAnswered(page: PageRequest): Promise<Page<SurveyRequest>>;
}
export const SURVEY_REPORT_REPOSITORY_TOKEN = Symbol(
  'SURVEY_REPORT_REPOSITORY_TOKEN'
);

/** Worker only: finds what was just paid, closed or attended, per business. */
export interface SurveyJobRepositoryPort {
  findEnabledSettings(limit: number): Promise<SurveySettings[]>;
  findCandidates(
    tenantId: string,
    trigger: SurveyTrigger,
    window: { since: Date; until: Date },
    limit: number
  ): Promise<SurveyCandidate[]>;
  markScanned(settingsId: string, until: Date): Promise<void>;
}
export const SURVEY_JOB_REPOSITORY_TOKEN = Symbol(
  'SURVEY_JOB_REPOSITORY_TOKEN'
);

/** The public answer page: a survey is found by its unguessable token only. */
export interface PublicSurveyRepositoryPort {
  findByToken(token: string): Promise<SurveyRequest | null>;
  saveAnswer(
    id: string,
    answer: { score: number; comment: string | null; answeredAt: Date }
  ): Promise<boolean>;
}
export const PUBLIC_SURVEY_REPOSITORY_TOKEN = Symbol(
  'PUBLIC_SURVEY_REPOSITORY_TOKEN'
);
