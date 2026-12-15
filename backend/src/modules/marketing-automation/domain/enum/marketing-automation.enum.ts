/** Records a workflow can start from (10.01). */
export enum RuleEntityType {
  LEAD = 'lead',
  DEAL = 'deal',
  CONTACT = 'contact',
}

export enum RuleEvent {
  CREATED = 'created',
  UPDATED = 'updated',
}

export enum ConditionOperator {
  EQUALS = 'equals',
  NOT_EQUALS = 'not_equals',
  CONTAINS = 'contains',
  AT_LEAST = 'at_least',
  AT_MOST = 'at_most',
  IS_SET = 'is_set',
  IS_EMPTY = 'is_empty',
}

/** What a workflow or a sequence step does (10.03). */
export enum RuleActionType {
  CREATE_TASK = 'create_task',
  NOTIFY = 'notify',
  SEND_SMS = 'send_sms',
  ASSIGN_LEAD = 'assign_lead',
  ENROLL_SEQUENCE = 'enroll_sequence',
}

export enum EnrollmentStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  STOPPED = 'stopped',
}

export enum EnrollmentStopReason {
  REPLIED = 'replied',
  MANUAL = 'manual',
  NO_CONTACT = 'no_contact',
  SEQUENCE_OFF = 'sequence_off',
}

/** Contact filters of a smart group (01.07, 08.06). */
export enum SegmentField {
  CITY = 'city',
  LIFECYCLE_STAGE = 'lifecycle_stage',
  SOURCE = 'source',
  TAG = 'tag',
  OWNER = 'owner',
  NO_PURCHASE_DAYS = 'no_purchase_days',
  CREATED_WITHIN_DAYS = 'created_within_days',
}

export enum CampaignMessageStatus {
  SCHEDULED = 'scheduled',
  SENDING = 'sending',
  SENT = 'sent',
  CANCELLED = 'cancelled',
}

export enum MessageVariant {
  A = 'a',
  B = 'b',
}
