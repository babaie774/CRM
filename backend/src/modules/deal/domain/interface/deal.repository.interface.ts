import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { Deal, DealHistory, Pipeline, PipelineStage } from '../entity';
import { DealSortField, DealStatus } from '../enum';

export interface DealListFilter {
  pipelineId?: string;
  stageId?: string;
  status?: DealStatus;
  contactId?: string;
  ownerUserId?: string;
  search?: string;
  closeFrom?: string;
  closeTo?: string;
  /** Only open deals idle for at least their stage's stale days. */
  isStale?: boolean;
  sortBy?: DealSortField;
  sortDirection?: 'ASC' | 'DESC';
}

export interface StageTotals {
  stageId: string;
  count: number;
  value: number;
}

export interface PipelineRepositoryPort {
  findAll(): Promise<Pipeline[]>;
  findById(id: string): Promise<Pipeline | null>;
  findStages(pipelineIds: string[]): Promise<PipelineStage[]>;
  /** Saves the pipeline, upserts the given stages and deletes the others, in one transaction. */
  saveWithStages(
    pipeline: Partial<Pipeline>,
    stages: Partial<PipelineStage>[]
  ): Promise<Pipeline>;
  softDelete(id: string): Promise<void>;
  count(): Promise<number>;
}

export const PIPELINE_REPOSITORY_TOKEN = Symbol('PIPELINE_REPOSITORY_TOKEN');

export interface DealRepositoryPort {
  findPage(filter: DealListFilter, page: PageRequest): Promise<Page<Deal>>;
  /** Open deals of one stage for the board, newest move first. */
  findOpenInStage(stageId: string, limit: number): Promise<Deal[]>;
  totalsByStage(pipelineId: string): Promise<StageTotals[]>;
  countOpenInStages(stageIds: string[]): Promise<number>;
  findById(id: string): Promise<Deal | null>;
  create(values: Partial<Deal>): Promise<Deal>;
  save(deal: Deal): Promise<Deal>;
  softDelete(id: string): Promise<void>;
  addHistory(row: Partial<DealHistory>): Promise<void>;
  findHistory(dealId: string, limit: number): Promise<DealHistory[]>;
  touch(id: string, at: Date): Promise<void>;
  moveContact(fromId: string, toId: string): Promise<void>;
}

export const DEAL_REPOSITORY_TOKEN = Symbol('DEAL_REPOSITORY_TOKEN');
