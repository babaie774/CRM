export const PORTAL_INVITE_TTL_HOURS = 72;
export const PORTAL_RESET_TTL_MINUTES = 15;
export const PORTAL_RESET_CODE_DIGITS = 6;
export const PORTAL_RESET_MAX_ATTEMPTS = 5;
/** Wrong passwords in a row before the account waits. */
export const PORTAL_LOGIN_MAX_FAILURES = 5;
export const PORTAL_LOCK_MINUTES = 15;
export const PORTAL_ACCESS_TTL_SECONDS = 900;
export const PORTAL_REFRESH_TTL_SECONDS = 2_592_000;
export const PORTAL_TOKEN_BYTES = 32;
export const PORTAL_PASSWORD_MIN_LENGTH = 8;
export const PORTAL_PASSWORD_MAX_LENGTH = 128;
export const PORTAL_ACCESS_COOKIE = 'crm_portal_access';
export const PORTAL_REFRESH_COOKIE = 'crm_portal_refresh';
export const PORTAL_REFRESH_COOKIE_PATH = '/api/portal/auth';
/** Portal tokens are signed with a key derived from the access secret and this label, so a portal token never opens the staff API. */
export const PORTAL_SIGNING_LABEL = 'crm-portal-access-v1';
export const PORTAL_ACTOR_KEY = 'portal.actor';
export const PORTAL_AUDIT_ENTITY = 'portal_account';
export const PORTAL_INVITE_PATH = '/portal/invite?token=';
export const PORTAL_USER_AGENT_MAX_LENGTH = 300;
export const PORTAL_SLUG_MAX_LENGTH = 60;
export const PORTAL_PHONE_MAX_LENGTH = 20;
export const PORTAL_CODE_PLACEHOLDER = '{code}';
export const PORTAL_LINK_PLACEHOLDER = '{link}';

/** What a portal notice is about (21.08). */
export enum PortalNoticeKind {
  NEW_PLAN = 'new_plan',
  UPCOMING_SESSION = 'upcoming_session',
  REPLY = 'reply',
}

export const PORTAL_NOTICE_TITLE_MAX_LENGTH = 160;
export const PORTAL_NOTICE_BODY_MAX_LENGTH = 500;
export const PORTAL_NOTICE_LIST_LIMIT = 50;
