export const PERCENT_SCALE = 100;
export const MAX_PERCENT = 100;
export const CODE_MIN_LENGTH = 3;
export const CODE_MAX_LENGTH = 30;
export const CODE_PATTERN = /^[A-Z0-9_-]+$/;
export const NAME_MAX_LENGTH = 80;
export const NOTE_MAX_LENGTH = 300;
export const MAX_CODE_CONTACTS = 200;
export const MAX_CODE_USES = 1_000_000;
export const MAX_TIERS = 10;
export const MAX_POINTS_ADJUST = 1_000_000;
/** Largest money value accepted, rials (one trillion). */
export const MAX_MONEY = 1_000_000_000_000;
export const PERCENT_DECIMALS = 2;
export const GROWTH_PAGE_LIMIT = 50;
export const LOYALTY_HISTORY_SIZE = 20;
export const LOYALTY_TOP_SIZE = 50;
/** Audit entity types this module listens to; owned by the deal and invoice modules. */
export const DEAL_ENTITY = 'deal';
export const PAYMENT_ENTITY = 'payment';
export const DEAL_STATUS_FIELD = 'status';
export const UPSELL_MAX_RULES = 100;
export const UPSELL_MAX_DELAY_DAYS = 365;
export const UPSELL_TEXT_MAX_LENGTH = 1000;
export const UPSELL_AUDIT_ENTITY = 'upsell_offer';
export const UPSELL_LINK = '/upsell';
export const MS_IN_DAY = 86_400_000;
