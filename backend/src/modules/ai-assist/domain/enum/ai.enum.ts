export enum AiInsightKind {
  TRANSCRIPT = 'transcript',
  CALL_SUMMARY = 'call_summary',
  CALL_QUALITY = 'call_quality',
  MESSAGE_DRAFT = 'message_draft',
  REPORT_ANSWER = 'report_answer',
}

export enum AiSubjectType {
  CALL = 'call',
  LEAD = 'lead',
  DEAL = 'deal',
  REPORT = 'report',
}

/** A person checks every AI output before it counts (14.09). */
export enum AiReviewStatus {
  DRAFT = 'draft',
  ACCEPTED = 'accepted',
  EDITED = 'edited',
  REJECTED = 'rejected',
}

export enum DraftPurpose {
  FOLLOW_UP = 'follow_up',
  INVITE = 'invite',
  REMINDER = 'reminder',
}
