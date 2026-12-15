export const INBOX_NAME_MAX_LENGTH = 80;
export const INBOX_TEXT_MAX_LENGTH = 4000;
export const INBOX_NOTE_MAX_LENGTH = 500;
export const INBOX_PROMPT_MAX_LENGTH = 300;
export const INBOX_PREVIEW_LENGTH = 120;
export const INBOX_BOT_QUESTIONS_MAX = 6;
export const INBOX_MEMBERS_MAX = 50;
/** Messages a visitor or a staff page reads in one call. */
export const INBOX_MESSAGES_PAGE = 100;
/** Visitor messages per conversation per minute (website chat abuse). */
export const VISITOR_MESSAGES_PER_MINUTE = 20;
export const ONE_MINUTE_MS = 60_000;
/** Random part of a channel token, as hex. */
export const CHANNEL_TOKEN_BYTES = 24;
export const CHANNEL_TOKEN_PATTERN = /^[a-f0-9]{48}$/;
/** A website visitor id the browser makes: 16 to 64 safe characters. */
export const VISITOR_ID_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;
export const MESSENGER_TIMEOUT_MS = 10_000;
export const INBOX_AUDIT_CHANNEL = 'inbox_channel';
