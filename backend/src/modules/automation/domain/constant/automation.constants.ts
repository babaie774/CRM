/** How many runs one run may start in a row before the chain is stopped (10.08). */
export const AUTOMATION_MAX_CHAIN_DEPTH = 5;
export const AUTOMATION_DEFAULT_MAX_ATTEMPTS = 5;
/** Waits after the 1st, 2nd, 3rd and 4th failure (10.11). */
export const AUTOMATION_RETRY_MINUTES = [1, 5, 30, 120];
export const AUTOMATION_BATCH_SIZE = 20;
/** A run still "running" after this long belonged to a worker that died. */
export const AUTOMATION_STALE_MINUTES = 15;
export const AUTOMATION_HANDLER_MAX_LENGTH = 80;
export const AUTOMATION_TRIGGER_MAX_LENGTH = 200;
export const AUTOMATION_ERROR_MAX_LENGTH = 500;
export const AUTOMATION_IDEMPOTENCY_KEY_MAX_LENGTH = 160;
export const AUTOMATION_RECORD_TYPE_MAX_LENGTH = 40;
/** Where the running run sits in the job's context, for the loop guard. */
export const AUTOMATION_RUN_CONTEXT_KEY = 'automation.run';
