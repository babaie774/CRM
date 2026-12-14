export const TEMPLATE_NAME_MAX_LENGTH = 80;
export const TEMPLATE_SUBJECT_MAX_LENGTH = 200;
export const MESSAGE_BODY_MAX_LENGTH = 2000;
export const MESSAGE_RECIPIENT_MAX_LENGTH = 160;
export const MESSAGE_RELATED_TYPE_MAX_LENGTH = 30;
export const MESSAGE_ERROR_MAX_LENGTH = 300;
export const SMS_GATEWAY_TIMEOUT_MS = 10_000;
export const KAVENEGAR_BASE_URL = 'https://api.kavenegar.com/v1';
/** {{ name }} style placeholders, letters, digits and underscore. */
export const TEMPLATE_PLACEHOLDER_PATTERN = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;

/** Bulk SMS (15.13): contacts per request, and SMS the worker sends per run. */
export const BULK_SMS_MAX_CONTACTS = 500;
export const SMS_QUEUE_BATCH_SIZE = 100;
