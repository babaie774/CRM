export const LEAD_SOURCE_TOKEN_BYTES = 24;
export const LEAD_SOURCE_TOKEN_PATTERN = /^[a-f0-9]{48}$/;
export const LEAD_SOURCE_NAME_MAX_LENGTH = 80;
export const LEAD_SOURCE_SECRET_MAX_LENGTH = 500;
export const LEAD_SOURCE_SECRET_MIN_LENGTH = 16;
export const LEAD_SOURCE_EXTERNAL_ID_MAX_LENGTH = 120;
export const LEAD_SOURCE_ERROR_MAX_LENGTH = 300;
export const LEAD_SOURCE_TEXT_MAX_LENGTH = 500;
/** Leads in one webhook call; Meta sends up to a few per call. */
export const LEAD_SOURCE_BATCH_MAX = 50;
export const META_GRAPH_HOST = 'https://graph.facebook.com';
export const META_GRAPH_VERSION = 'v21.0';
export const META_TIMEOUT_MS = 10_000;
export const META_SIGNATURE_PREFIX = 'sha256=';
/** Header names, lower case as Fastify gives them. */
export const META_SIGNATURE_HEADER = 'x-hub-signature-256';
export const SOURCE_SECRET_HEADER = 'x-webhook-secret';
