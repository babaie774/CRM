export const PHONE_PATTERN = /^09\d{9}$/;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 72;
export const FULL_NAME_MAX_LENGTH = 120;
export const EMAIL_MAX_LENGTH = 160;
export const TEAM_NAME_MAX_LENGTH = 80;
export const TENANT_SLUG_MAX_LENGTH = 40;
export const USER_AGENT_MAX_LENGTH = 255;
export const REFRESH_TOKEN_BYTES = 48;
export const SCRYPT_KEY_LENGTH = 64;
export const SCRYPT_SALT_BYTES = 16;
export const USER_OPTIONS_LIMIT = 500;
export const AUDIT_ENTITY_SESSION = 'session';
export const AUDIT_ENTITY_USER = 'user';
export const AUDIT_ENTITY_SUPPORT_ACCESS = 'support_access';
export const SUPPORT_ACCESS_MAX_HOURS = 72;
export const SUPPORT_ACCESS_REASON_MAX_LENGTH = 300;

/** Six digits of an authenticator app (12.09). */
export const TOTP_CODE_PATTERN = /^\d{6}$/;
/** Name shown in the authenticator app next to the account. */
export const TOTP_ISSUER = 'CRM';
