export const FINANCE_AUDIT_CONTRACT = 'recurring_contract';

export const FINANCE_NAME_MAX_LENGTH = 160;
export const FINANCE_CODE_MAX_LENGTH = 20;
export const FINANCE_ADDRESS_MAX_LENGTH = 300;
export const FINANCE_NOTE_MAX_LENGTH = 1000;
export const FINANCE_URL_MAX_LENGTH = 300;
export const FINANCE_TOKEN_MAX_LENGTH = 500;
export const FINANCE_MERCHANT_MAX_LENGTH = 60;
export const FINANCE_ERROR_MAX_LENGTH = 1000;
export const FINANCE_LINES_MAX = 30;
export const FINANCE_TITLE_MAX_LENGTH = 160;

/** Bytes of randomness in a pay link token. */
export const PAY_LINK_TOKEN_BYTES = 24;
export const PAY_LINK_PATH = '/p';
/** Days a pay link stays open (18.16). */
export const PAY_LINK_VALID_DAYS = 14;
export const PAY_CALLBACK_OK = 'OK';

/** Months in each contract period (18.17). */
export const MONTHS_IN_PERIOD = { monthly: 1, quarterly: 3, yearly: 12 };
/** Days after the invoice date that a contract invoice falls due. */
export const CONTRACT_DUE_DAYS = 7;
/** Contracts invoiced per tenant in one run; the rest wait for the next run. */
export const CONTRACT_RUN_BATCH = 200;
/** A run that missed days catches up at most this many periods per contract. */
export const CONTRACT_CATCH_UP_MAX = 3;

/** Tax system (18.18): fiscal memory id length, product/service id length. */
export const TAX_MEMORY_ID_LENGTH = 6;
export const TAX_SERVICE_ID_LENGTH = 13;
export const TAX_HTTP_TIMEOUT_MS = 20_000;
export const TAX_INQUIRY_BATCH = 100;
/** Submissions still unanswered after this many checks are marked failed. */
export const TAX_INQUIRY_MAX_ATTEMPTS = 48;
/** Rials in one Toman. */
export const RIALS_PER_TOMAN = 10;

export const FINANCE_CONTRACT_CRON = '0 6 * * *';
export const FINANCE_TAX_CRON = '*/30 * * * *';
