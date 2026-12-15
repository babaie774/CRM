import {
  badRequestResponse,
  conflictResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const STAFF = 'Marketing add-on; staff.';
const MANAGERS = 'Marketing add-on; OWNER and MANAGER.';
const INVALID = badRequestResponse('Input invalid.');
const LIST_404 = notFoundResponse('List not found.');
const RECORD_404 = notFoundResponse('Record not found.');
const HELD = conflictResponse('Another caller holds the record.');

const staff = (title: string, text: string, ok: string, extra = [INVALID]) =>
  describeEndpoint(title, `${STAFF} ${text}`, [okResponse(ok), ...extra]);
const managers = (title: string, text: string, ok: string, extra = [INVALID]) =>
  describeEndpoint(title, `${MANAGERS} ${text}`, [okResponse(ok), ...extra]);

export const listCallListsEndpoint = () =>
  staff('Call lists', 'Archived lists only with isArchivedToo.', 'Lists.', []);
export const getCallListEndpoint = () =>
  staff('One call list', 'Fields and result codes.', 'The list.', [LIST_404]);
export const createCallListEndpoint = () =>
  managers(
    'Create a call list',
    'Raw lists must fill their required fields before sales; warm and customer lists go straight to sales. Codes left out get the defaults.',
    'The list.'
  );
export const updateCallListEndpoint = () =>
  managers(
    'Change a call list',
    'Fields, codes and their effects, lock time.',
    'The list.',
    [INVALID, LIST_404]
  );
export const importRowsEndpoint = () =>
  managers(
    'Import mapped rows',
    'Up to 1000 rows a call. Phones are normalised; phones already in the bank, unusable phones and do-not-call phones are counted and skipped.',
    'Counts.',
    [INVALID, LIST_404]
  );
export const activateEndpoint = () =>
  managers(
    'Activate a batch',
    'Moves this many pool rows, oldest first, into the working queue.',
    'How many moved.',
    [INVALID, LIST_404]
  );
export const rechargeEndpoint = () =>
  managers(
    'Start a new round',
    'Rows called in this round come back to the queue; closed rows stay closed.',
    'How many came back.',
    [INVALID, LIST_404]
  );
export const listStatsEndpoint = () =>
  staff(
    'List coverage',
    'Raw, active, called, not called, closed, sent to sales and blocked.',
    'Counts.',
    [LIST_404]
  );
export const listRecordsEndpoint = () =>
  managers(
    'Rows of a list',
    'Paged; filter by status, phone prefix or name.',
    'A page of rows.',
    [LIST_404]
  );
export const nextRecordEndpoint = () =>
  staff(
    'Take the next row',
    'Returns the row I already hold, or locks the next free one for the list lock time. Two callers never get the same row.',
    'The row with its list and history, or null when the queue is empty.',
    [LIST_404]
  );
export const getRecordEndpoint = () =>
  staff('One row', 'With its list and call history.', 'The row.', [RECORD_404]);
export const releaseRecordEndpoint = () =>
  staff('Release a row', 'Gives my held row back to the queue.', 'Released.', [
    INVALID,
    HELD,
    RECORD_404,
  ]);
export const saveResultEndpoint = () =>
  staff(
    'Save a call result',
    'Applies the code effect: retry later, close, send to sales as a lead, follow-up task, or do-not-call (also flags the contact).',
    'The row, and the lead and task made.',
    [INVALID, HELD, RECORD_404]
  );
export const reopenRecordEndpoint = () =>
  managers(
    'Reopen a closed row',
    'Back to the queue for a new try.',
    'The row.',
    [INVALID, RECORD_404]
  );
export const listDncEndpoint = () =>
  managers('Do-not-call list', 'Newest first.', 'Phones and reasons.', []);
export const handoverEndpoint = () =>
  managers(
    'Hand over a user’s work',
    'Open leads go to the successor (or the team queue), open tasks with their reminders to the successor, held rows are released. History keeps the former owner.',
    'How much moved.'
  );
