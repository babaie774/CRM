import { PackageKey } from '@modules/base/auth/domain/enum';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { AutomationRun } from '../entity';
import { AutomationRunStatus } from '../enum';

/**
 * A kind of background work a module offers, e.g. sending an invoice to the
 * accounting system. It runs in the worker for the run's tenant; a thrown
 * error is retried, a returned object is kept as the run's result.
 */
export interface AutomationHandler {
  readonly key: string;
  readonly packageKey: PackageKey;
  run(
    payload: Record<string, unknown>
  ): Promise<Record<string, unknown> | void>;
}

export interface EnqueueAutomationInput {
  handler: string;
  trigger: string;
  payload?: Record<string, unknown>;
  recordType?: string | null;
  recordId?: string | null;
  runAfter?: Date;
  idempotencyKey?: string | null;
  maxAttempts?: number;
  /** Needed when no request or run is in progress, e.g. in an event listener. */
  tenantId?: string;
}

/** The run in progress, kept in the job context for the loop guard. */
export interface RunningAutomation {
  id: string;
  tenantId: string;
  chainId: string;
  depth: number;
}

export interface ClaimedAutomationRun {
  id: string;
  tenantId: string;
  handler: string;
  payload: Record<string, unknown>;
  attempts: number;
  maxAttempts: number;
  depth: number;
  chainId: string;
}

export interface AutomationRunFilter {
  status?: AutomationRunStatus;
  handler?: string;
  recordType?: string;
  recordId?: string;
}

/** Tenant-scoped history for the API. */
export interface AutomationRunRepositoryPort {
  findPage(
    filter: AutomationRunFilter,
    page: PageRequest
  ): Promise<Page<AutomationRun>>;
  findById(id: string): Promise<AutomationRun | null>;
  countByStatus(): Promise<Record<string, number>>;
  save(run: AutomationRun): Promise<AutomationRun>;
}

/** Cross-tenant queue for producers and the worker; every call names its tenant. */
export interface AutomationQueueRepositoryPort {
  findByKey(
    tenantId: string,
    handler: string,
    idempotencyKey: string
  ): Promise<AutomationRun | null>;
  existsInChain(
    tenantId: string,
    chainId: string,
    handler: string,
    recordId: string
  ): Promise<boolean>;
  insert(values: Partial<AutomationRun>): Promise<AutomationRun>;
  claimDue(
    now: Date,
    staleBefore: Date,
    limit: number
  ): Promise<ClaimedAutomationRun[]>;
  finish(id: string, values: Partial<AutomationRun>): Promise<void>;
}

export const AUTOMATION_RUN_REPOSITORY_TOKEN = Symbol(
  'AUTOMATION_RUN_REPOSITORY_TOKEN'
);
export const AUTOMATION_QUEUE_REPOSITORY_TOKEN = Symbol(
  'AUTOMATION_QUEUE_REPOSITORY_TOKEN'
);
