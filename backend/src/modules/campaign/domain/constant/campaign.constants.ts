export const CAMPAIGN_AUDIT_ENTITY = 'campaign';
export const CAMPAIGN_NAME_MAX_LENGTH = 120;
export const CAMPAIGN_UTM_MAX_LENGTH = 100;
export const CAMPAIGN_AUDIENCE_MAX_LENGTH = 500;
export const CAMPAIGN_NOTES_MAX_LENGTH = 2000;
export const CAMPAIGN_COST_NOTE_MAX_LENGTH = 200;
export const CAMPAIGN_MAX_AMOUNT = 1_000_000_000_000;
export const CAMPAIGN_COST_LIMIT = 500;
export const CAMPAIGN_REFERRER_LIMIT = 50;
/** utm_campaign values are matched lower-case, letters, digits, - and _ only. */
export const CAMPAIGN_UTM_PATTERN = /^[a-z0-9_-]+$/;
export const TOUCH_NOTE_MAX_LENGTH = 200;
export const TOUCH_SOURCE_MAX_LENGTH = 60;
/** At most this many touches are listed or kept per contact. */
export const TOUCH_LIMIT_PER_CONTACT = 100;
/** The longest report range, in days. */
export const ATTRIBUTION_MAX_DAYS = 366;
/** U-shaped model: first and last touch get this share each, the rest split the remainder. */
export const POSITION_END_SHARE = 0.4;
export const MS_IN_DAY = 86_400_000;
