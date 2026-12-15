export const SD_TITLE_MAX_LENGTH = 160;
export const SD_TEXT_MAX_LENGTH = 2000;
export const SD_NOTE_MAX_LENGTH = 500;
export const SD_STEPS_MAX = 40;
export const SD_DOC_ITEMS_MAX = 30;
export const SD_GROUP_CAPACITY_MAX = 500;
export const SD_LIST_MAX = 100;
export const SD_THREAD_PAGE = 200;
export const SD_KEY_MAX_LENGTH = 40;

/** Record types a thread can sit under; add-ons register more (25.25). */
export const THREAD_SERVICE_JOB = 'service_job';
export const THREAD_DOCUMENT_REQUEST = 'document_request';
/** Files a customer sends for one item of a document request (25.29). */
export const ATTACHMENT_DOCUMENT_ITEM = 'document_item';

export const SD_AUDIT_JOB = 'service_job';
export const SD_AUDIT_SESSION = 'group_session';
export const SD_AUDIT_DOCUMENT = 'document_request';
const BYTES_IN_MEGABYTE = 1024 * 1024;
const UPLOAD_MAX_MEGABYTES = 10;
/** The same limit the file module applies. */
export const SD_UPLOAD_MAX_BYTES = UPLOAD_MAX_MEGABYTES * BYTES_IN_MEGABYTE;
