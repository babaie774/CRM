/** Kind of service file (19.01); each has its own intake questions (11.10). */
export enum CaseType {
  EDUCATION = 'education',
  WORKSHOP = 'workshop',
  PERIODIC = 'periodic',
}

export enum CaseStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  CLOSED = 'closed',
}

/** Service level (19.09). */
export enum CaseTier {
  STANDARD = 'standard',
  VIP = 'vip',
}

/** What happened to a file; its history survives a change of counselor (19.12). */
export enum CaseEventKind {
  CREATED = 'created',
  TEAM_CHANGED = 'team_changed',
  SUSPENDED = 'suspended',
  RESUMED = 'resumed',
  RENEWED = 'renewed',
  TIER_CHANGED = 'tier_changed',
  CLOSED = 'closed',
  CHECKLIST = 'checklist',
}

/** A promised service (19.05). */
export enum ServiceKind {
  SESSION = 'session',
  FOLLOW_UP = 'follow_up',
}

/** How a promised service ended (19.06, 19.07, 19.10). */
export enum ServiceStatus {
  DELIVERED = 'delivered',
  /** The center cancelled: not taken from the quota (19.10). */
  CANCELLED_BY_CENTER = 'cancelled_by_center',
  /** The client cancelled late: taken from the quota. */
  CANCELLED_BY_CLIENT = 'cancelled_by_client',
  COMPENSATION = 'compensation',
}

export enum GoalStatus {
  OPEN = 'open',
  ACHIEVED = 'achieved',
  MISSED = 'missed',
}

/** Study plan life (22.05, 25.19). */
export enum PlanStatus {
  DRAFT = 'draft',
  IN_REVIEW = 'in_review',
  PUBLISHED = 'published',
  SUPERSEDED = 'superseded',
}

/** A student's mark on one plan item (22.06). */
export enum PlanItemStatus {
  DONE = 'done',
  PARTIAL = 'partial',
  MISSED = 'missed',
}

export enum ChangeRequestStatus {
  OPEN = 'open',
  DONE = 'done',
  REJECTED = 'rejected',
}

/** Relationship health (25.20). */
export enum HealthLevel {
  GOOD = 'good',
  AT_RISK = 'at_risk',
  CRITICAL = 'critical',
}

/** Who wrote a daily report. */
export enum ReportAuthor {
  STUDENT = 'student',
  STAFF = 'staff',
}
