/** Rows per file; bigger files are split by the user. */
export const IMPORT_MAX_ROWS = 20_000;
/** Rows per upload request, so a part stays under the 1 MiB body limit. */
export const IMPORT_UPLOAD_CHUNK = 1_000;
/** Rows imported per apply request, so each one ends well before a timeout. */
export const IMPORT_APPLY_CHUNK = 250;
export const IMPORT_MAX_COLUMNS = 60;
export const IMPORT_CELL_MAX_LENGTH = 2_000;
export const IMPORT_FILE_NAME_MAX_LENGTH = 200;
/** Problems kept for the error report; the count is always exact. */
export const IMPORT_MAX_KEPT_PROBLEMS = 2_000;
export const IMPORT_PREVIEW_ROWS = 20;
export const RIALS_PER_TOMAN = 10;
