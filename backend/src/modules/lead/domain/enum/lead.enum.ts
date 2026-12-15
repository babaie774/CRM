/** First-contact states (04.01) plus the two ends of a lead. */
export enum LeadStatus {
  NEW = 'new',
  AWAITING_CALL = 'awaiting_call',
  RESPONDED = 'responded',
  /** Missing name or a phone that is not valid (02.11). */
  NEEDS_REVIEW = 'needs_review',
  INVALID = 'invalid',
  CONVERTED = 'converted',
  LOST = 'lost',
}

/** Real inquiry, wrong data or someone unrelated (04.09). */
export enum LeadQuality {
  UNCHECKED = 'unchecked',
  VALID = 'valid',
  INVALID = 'invalid',
  UNRELATED = 'unrelated',
}

export enum LeadTimeframe {
  TODAY = 'today',
  NEXT_WEEK = 'next_week',
  NEXT_MONTH = 'next_month',
  UNKNOWN = 'unknown',
}

export enum LeadReadiness {
  NEEDS_INFO = 'needs_info',
  COMPARING = 'comparing',
  READY = 'ready',
  NO_INTENT = 'no_intent',
}

/** Where the lead came in (02.01 to 02.04). */
export enum LeadChannel {
  MANUAL = 'manual',
  FORM = 'form',
  API = 'api',
  /** An unknown caller turned into a lead by the operator (02.05). */
  CALL = 'call',
  /** A chat on the website or a messenger, after the chatbot (02.06, 25.03). */
  CHAT = 'chat',
  /** A row of an imported file (02.02). */
  IMPORT = 'import',
}

export enum LeadHistoryKind {
  CREATED = 'created',
  STATUS = 'status',
  ASSIGNED = 'assigned',
  RECLAIMED = 'reclaimed',
  REACTIVATED = 'reactivated',
}
