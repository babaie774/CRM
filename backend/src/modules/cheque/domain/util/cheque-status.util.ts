import { ChequeDirection, ChequeStatus } from '../enum';

const S = ChequeStatus;

const RECEIVED_MOVES: Record<ChequeStatus, ChequeStatus[]> = {
  [S.PENDING]: [S.DEPOSITED, S.CLEARED, S.SPENT, S.RETURNED, S.BOUNCED],
  [S.DEPOSITED]: [S.CLEARED, S.BOUNCED, S.PENDING],
  [S.BOUNCED]: [S.CLEARED, S.RETURNED, S.PENDING],
  [S.SPENT]: [S.PENDING, S.BOUNCED],
  [S.RETURNED]: [],
  [S.CLEARED]: [],
  [S.CANCELLED]: [],
};

const PAID_MOVES: Record<ChequeStatus, ChequeStatus[]> = {
  [S.PENDING]: [S.CLEARED, S.BOUNCED, S.CANCELLED],
  [S.BOUNCED]: [S.CLEARED, S.CANCELLED],
  [S.DEPOSITED]: [],
  [S.SPENT]: [],
  [S.RETURNED]: [],
  [S.CLEARED]: [],
  [S.CANCELLED]: [],
};

/** The statuses a cheque may move to from where it is now. */
export const nextStatuses = (
  direction: ChequeDirection,
  from: ChequeStatus
): ChequeStatus[] =>
  (direction === ChequeDirection.RECEIVED ? RECEIVED_MOVES : PAID_MOVES)[from];

export const canMove = (
  direction: ChequeDirection,
  from: ChequeStatus,
  to: ChequeStatus
): boolean => nextStatuses(direction, from).includes(to);

/** Still waiting for its money: the reminder and "due soon" count these. */
export const OPEN_STATUSES: ChequeStatus[] = [S.PENDING, S.DEPOSITED];

/** A cleared, returned or cancelled cheque is history and is not edited. */
export const isClosed = (status: ChequeStatus): boolean =>
  status === S.CLEARED || status === S.RETURNED || status === S.CANCELLED;

/** Unicode code of the digit zero in Persian and in Arabic script. */
const PERSIAN_ZERO = 0x06f0;
const ARABIC_ZERO = 0x0660;
const DIGITS = 10;

const asciiDigit = (char: string): string => {
  const code = char.charCodeAt(0);
  for (const zero of [PERSIAN_ZERO, ARABIC_ZERO]) {
    if (code >= zero && code < zero + DIGITS) return String(code - zero);
  }
  return char;
};

/** Persian or Arabic digits become ASCII; spaces and dashes are dropped. */
export const normalizeSayad = (value: string): string =>
  [...value.replace(/[\s-]/g, '')].map(asciiDigit).join('');
