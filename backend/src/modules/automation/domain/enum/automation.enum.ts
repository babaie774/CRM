export enum AutomationRunStatus {
  QUEUED = 'queued',
  RUNNING = 'running',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
  SKIPPED = 'skipped',
}

/** Why a run was not carried out (10.08, 10.09). */
export enum AutomationSkipReason {
  /** The same work for the same record already ran in this chain. */
  LOOP = 'loop',
  /** The chain grew longer than the limit. */
  TOO_DEEP = 'too_deep',
  CANCELLED = 'cancelled',
  /** No module handles this work any more, e.g. its package was removed. */
  NO_HANDLER = 'no_handler',
}
