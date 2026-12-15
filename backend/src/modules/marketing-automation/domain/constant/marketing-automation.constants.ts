import { RuleEntityType } from '../enum';

export const RULE_HANDLER_KEY = 'marketing.workflow';
export const RULE_TRIGGER = 'audit.recorded';
export const MAX_RULES = 100;
export const MAX_CONDITIONS = 10;
export const MAX_ACTIONS = 10;
export const MAX_RULE_DELAY_MINUTES = 60 * 24 * 30;
export const MAX_DUE_HOURS = 24 * 90;
export const NAME_MAX_LENGTH = 80;
export const TEXT_MAX_LENGTH = 300;
export const VALUE_MAX_LENGTH = 100;
export const MS_IN_MINUTE = 60_000;
export const MS_IN_HOUR = 3_600_000;
export const DEFAULT_TASK_DUE_HOURS = 24;

export const MAX_SEQUENCES = 50;
export const MAX_SEQUENCE_STEPS = 10;
export const MAX_STEP_DELAY_HOURS = 24 * 60;
export const MAX_ENROLL_AT_ONCE = 500;
export const ENROLLMENT_BATCH = 200;
export const ENROLLMENT_PAGE_LIMIT = 50;

export const MAX_SEGMENTS = 50;
export const MAX_SEGMENT_DAYS = 3650;
export const SEGMENT_PREVIEW_SIZE = 20;
/** Most recipients one scheduled message may reach. */
export const MAX_MESSAGE_RECIPIENTS = 5000;
export const MAX_VARIANT_PERCENT = 50;
export const MESSAGE_RESULT_DAYS = 14;
export const MESSAGE_PAGE_LIMIT = 50;
/** Scheduled messages one worker tick starts. */
export const MESSAGE_CLAIM_BATCH = 5;
export const MESSAGE_RELATED_TYPE = 'campaign_message';
export const SEQUENCE_RELATED_TYPE = 'follow_up_sequence';

/**
 * Columns a workflow may test, per record type; keys are what the API
 * names them, values the SQL column. Owner and contact are always loaded.
 */
export const RULE_FIELDS: Record<RuleEntityType, Record<string, string>> = {
  [RuleEntityType.LEAD]: {
    status: 'status',
    quality: 'quality',
    channel: 'channel',
    source: 'source',
    campaignId: 'campaign_id',
    city: 'city',
    topic: 'topic',
    readiness: 'readiness',
    timeframe: 'timeframe',
    budget: 'budget',
    autoScore: 'auto_score',
    firstResponseAt: 'first_response_at',
    ownerUserId: 'owner_user_id',
  },
  [RuleEntityType.DEAL]: {
    status: 'status',
    pipelineId: 'pipeline_id',
    stageId: 'stage_id',
    value: 'value',
    probability: 'probability',
    expectedCloseDate: 'expected_close_date',
    ownerUserId: 'owner_user_id',
  },
  [RuleEntityType.CONTACT]: {
    lifecycleStage: 'lifecycle_stage',
    city: 'city',
    source: 'source',
    tags: 'tags',
    hasMarketingConsent: 'has_marketing_consent',
    ownerUserId: 'owner_user_id',
  },
};
