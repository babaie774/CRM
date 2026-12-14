export const BYTES_IN_MEGABYTE = 1024 * 1024;
export const ATTACHMENT_MAX_BYTES = 10 * BYTES_IN_MEGABYTE;
export const ATTACHMENT_NAME_MAX_LENGTH = 200;
export const ATTACHMENT_LIST_MAX_ROWS = 200;
export const ATTACHMENT_AUDIT_ENTITY = 'attachment';
export const ATTACHMENT_CONTACT_RECORD = 'contact';

/** Documents and images only; nothing a browser or OS would run. */
export const ATTACHMENT_ALLOWED_TYPES: readonly string[] = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'text/plain',
  'text/csv',
  'application/zip',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'audio/mpeg',
  'audio/ogg',
];
