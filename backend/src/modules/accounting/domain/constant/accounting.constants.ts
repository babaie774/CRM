export const ACCOUNTING_PUSH_HANDLER = 'accounting.push-document';
export const ACCOUNTING_PULL_HANDLER = 'accounting.pull-settlements';
export const ACCOUNTING_RECORD_TYPES = ['invoice', 'payment'];
export const ACCOUNTING_NAME_MAX_LENGTH = 100;
export const ACCOUNTING_URL_MAX_LENGTH = 300;
export const ACCOUNTING_TOKEN_MAX_LENGTH = 500;
export const ACCOUNTING_CODE_MAX_LENGTH = 80;
export const ACCOUNTING_LABEL_MAX_LENGTH = 200;
export const ACCOUNTING_KEY_MAX_LENGTH = 160;
export const ACCOUNTING_REF_MAX_LENGTH = 120;
export const ACCOUNTING_ERROR_MAX_LENGTH = 500;
export const ACCOUNTING_TIMEOUT_MS = 15_000;
/** Rows in one CSV upload or export. */
export const ACCOUNTING_CSV_MAX_ROWS = 2000;
export const ACCOUNTING_CSV_MAX_LENGTH = 2_000_000;
/** Rials in one Toman. */
export const RIALS_PER_TOMAN = 10;
/** The mapping key used for the default revenue account and cost center. */
export const ACCOUNTING_DEFAULT_KEY = 'default';
export const ACCOUNTING_PULL_CRON = '*/15 * * * *';
/** Put before a settlement reference on the CRM receipt it becomes. */
export const INVOICE_REFERENCE_PREFIX = 'ACC:';
/**
 * Starting account codes a preset saves when none is mapped yet (26.11). They
 * follow the common Iranian chart of accounts; each business can change them.
 */
export const PRESET_ACCOUNT_CODES = {
  revenue: '4101',
  receivable: '1104',
  tax: '2106',
  discount: '4103',
  bank: '1102',
};
/** Byte order mark, so Excel opens a Persian CSV as UTF-8. */
export const CSV_BOM = '﻿';
