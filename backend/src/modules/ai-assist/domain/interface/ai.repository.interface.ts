import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { AiInsight, AiSettings } from '../entity';
import { AiInsightKind, AiSubjectType } from '../enum';

import type {
  CallContext,
  DateRange,
  MetricRow,
  ScoredItem,
  SubjectContext,
} from './ai.types';

export const AI_SETTINGS_REPOSITORY_TOKEN = Symbol('AiSettingsRepository');
export const AI_INSIGHT_REPOSITORY_TOKEN = Symbol('AiInsightRepository');
export const AI_CONTEXT_READER_TOKEN = Symbol('AiContextReader');

export interface AiSettingsRepositoryPort {
  find(): Promise<AiSettings | null>;
  findWithKey(): Promise<AiSettings | null>;
  create(values: Partial<AiSettings>): Promise<AiSettings>;
  save(row: AiSettings): Promise<AiSettings>;
}

export interface InsightSearch {
  kind: AiInsightKind;
  text?: string;
  /** Agents see only what they made. */
  createdByUserId?: string;
}

export interface AiInsightRepositoryPort {
  create(values: Partial<AiInsight>): Promise<AiInsight>;
  save(row: AiInsight): Promise<AiInsight>;
  findById(id: string): Promise<AiInsight | null>;
  findForSubject(type: AiSubjectType, id: string): Promise<AiInsight[]>;
  findLatest(
    kind: AiInsightKind,
    type: AiSubjectType,
    id: string
  ): Promise<AiInsight | null>;
  search(filter: InsightSearch, page: PageRequest): Promise<Page<AiInsight>>;
}

/**
 * Read-only views of other modules' tables, scoped to the tenant and, for
 * agents, to their own rows (ownerUserId set).
 */
export interface AiContextReaderPort {
  call(id: string, ownerUserId?: string): Promise<CallContext | null>;
  lead(id: string, ownerUserId?: string): Promise<SubjectContext | null>;
  deal(id: string, ownerUserId?: string): Promise<SubjectContext | null>;
  recentActivity(contactId: string, limit: number): Promise<string[]>;
  metrics(current: DateRange, previous: DateRange): Promise<MetricRow[]>;
  leadPriority(ownerUserId?: string): Promise<ScoredItem[]>;
  dealRisk(ownerUserId?: string): Promise<ScoredItem[]>;
}
