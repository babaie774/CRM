/** Raised when the file layout changes in a way an older reader can't follow. */
export const ARCHIVE_FORMAT = 'crm-org-export';
export const ARCHIVE_VERSION = 1;

/** Billing and support rows belong to the vendor, not to the business. */
export const NOT_TRANSFERRED_TABLES = [
  'subscription',
  'subscription_invoice',
  'support_access',
];

/** Sign-ins are not copied; on import they are all closed. */
export const CLEARED_TABLES = ['auth_session', 'portal_session'];

/** Uploaded files live under UPLOAD_DIR as `<tenant id>/<file id>`. */
export const FILE_TABLE = 'attachment';
export const FILE_KEY_COLUMN = 'storage_key';

export const READ_BATCH_ROWS = 1000;
export const INSERT_BATCH_ROWS = 500;
export const TRANSFER_FOLDER = '_transfer';
export const EXPORT_FILE_EXTENSION = '.crmx';
/** An export can be downloaded for a day; then it is removed. */
export const EXPORT_KEEP_MS = 86_400_000;
export const IMPORT_MAX_BYTES = 2 * 1024 * 1024 * 1024;
export const PASSPHRASE_MIN_LENGTH = 8;
