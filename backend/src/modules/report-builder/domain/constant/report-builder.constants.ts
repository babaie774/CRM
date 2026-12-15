import { PackageKey } from '@modules/base/auth/domain/enum';

/** Tables a manager can build a report on (13.14). */
export enum ReportSource {
  CONTACTS = 'contacts',
  INVOICES = 'invoices',
  ACTIVITIES = 'activities',
  TICKETS = 'tickets',
  TASKS = 'tasks',
  DEALS = 'deals',
  LEADS = 'leads',
}

export enum FieldKind {
  TEXT = 'text',
  NUMBER = 'number',
  MONEY = 'money',
  DATE = 'date',
  BOOL = 'bool',
  USER = 'user',
  TAGS = 'tags',
}

export enum FilterOp {
  EQ = 'eq',
  NEQ = 'neq',
  CONTAINS = 'contains',
  GT = 'gt',
  GTE = 'gte',
  LT = 'lt',
  LTE = 'lte',
  LAST_DAYS = 'last_days',
  EMPTY = 'empty',
  NOT_EMPTY = 'not_empty',
  HAS = 'has',
}

export enum ReportMeasure {
  COUNT = 'count',
  SUM = 'sum',
  AVG = 'avg',
}

export enum ScheduleFrequency {
  NONE = 'none',
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
}

export interface SourceField {
  column: string;
  kind: FieldKind;
}

export interface SourceDefinition {
  table: string;
  package: PackageKey;
  fields: Record<string, SourceField>;
}

const f = (column: string, kind: FieldKind): SourceField => ({ column, kind });
const CREATED = f('created_at', FieldKind.DATE);

/** Whitelist of tables and columns: the only names that reach SQL. */
export const REPORT_SOURCES: Record<ReportSource, SourceDefinition> = {
  [ReportSource.CONTACTS]: {
    table: 'contact',
    package: PackageKey.CORE,
    fields: {
      name: f('name', FieldKind.TEXT),
      type: f('type', FieldKind.TEXT),
      phone: f('primary_phone', FieldKind.TEXT),
      city: f('city', FieldKind.TEXT),
      source: f('source', FieldKind.TEXT),
      lifecycleStage: f('lifecycle_stage', FieldKind.TEXT),
      tags: f('tags', FieldKind.TAGS),
      owner: f('owner_user_id', FieldKind.USER),
      lastActivityAt: f('last_activity_at', FieldKind.DATE),
      createdAt: CREATED,
    },
  },
  [ReportSource.INVOICES]: {
    table: 'invoice',
    package: PackageKey.CORE,
    fields: {
      number: f('number', FieldKind.NUMBER),
      kind: f('kind', FieldKind.TEXT),
      status: f('status', FieldKind.TEXT),
      total: f('total', FieldKind.MONEY),
      paidTotal: f('paid_total', FieldKind.MONEY),
      discountTotal: f('discount_total', FieldKind.MONEY),
      issueDate: f('issue_date', FieldKind.DATE),
      dueDate: f('due_date', FieldKind.DATE),
      owner: f('owner_user_id', FieldKind.USER),
      createdAt: CREATED,
    },
  },
  [ReportSource.ACTIVITIES]: {
    table: 'activity',
    package: PackageKey.CORE,
    fields: {
      type: f('type', FieldKind.TEXT),
      direction: f('direction', FieldKind.TEXT),
      outcome: f('outcome', FieldKind.TEXT),
      subject: f('subject', FieldKind.TEXT),
      durationMinutes: f('duration_minutes', FieldKind.NUMBER),
      occurredAt: f('occurred_at', FieldKind.DATE),
      owner: f('owner_user_id', FieldKind.USER),
      createdAt: CREATED,
    },
  },
  [ReportSource.TICKETS]: {
    table: 'ticket',
    package: PackageKey.CORE,
    fields: {
      number: f('number', FieldKind.NUMBER),
      subject: f('subject', FieldKind.TEXT),
      status: f('status', FieldKind.TEXT),
      priority: f('priority', FieldKind.TEXT),
      channel: f('channel', FieldKind.TEXT),
      satisfactionScore: f('satisfaction_score', FieldKind.NUMBER),
      assignee: f('assignee_user_id', FieldKind.USER),
      resolvedAt: f('resolved_at', FieldKind.DATE),
      createdAt: CREATED,
    },
  },
  [ReportSource.TASKS]: {
    table: 'task',
    package: PackageKey.CORE,
    fields: {
      title: f('title', FieldKind.TEXT),
      status: f('status', FieldKind.TEXT),
      priority: f('priority', FieldKind.TEXT),
      assignee: f('assignee_user_id', FieldKind.USER),
      dueAt: f('due_at', FieldKind.DATE),
      completedAt: f('completed_at', FieldKind.DATE),
      createdAt: CREATED,
    },
  },
  [ReportSource.DEALS]: {
    table: 'deal',
    package: PackageKey.MARKETING,
    fields: {
      title: f('title', FieldKind.TEXT),
      status: f('status', FieldKind.TEXT),
      value: f('value', FieldKind.MONEY),
      probability: f('probability', FieldKind.NUMBER),
      lostReason: f('lost_reason', FieldKind.TEXT),
      owner: f('owner_user_id', FieldKind.USER),
      expectedCloseDate: f('expected_close_date', FieldKind.DATE),
      closedAt: f('closed_at', FieldKind.DATE),
      createdAt: CREATED,
    },
  },
  [ReportSource.LEADS]: {
    table: 'lead',
    package: PackageKey.MARKETING,
    fields: {
      status: f('status', FieldKind.TEXT),
      quality: f('quality', FieldKind.TEXT),
      channel: f('channel', FieldKind.TEXT),
      source: f('source', FieldKind.TEXT),
      city: f('city', FieldKind.TEXT),
      budget: f('budget', FieldKind.MONEY),
      owner: f('owner_user_id', FieldKind.USER),
      closedAt: f('closed_at', FieldKind.DATE),
      createdAt: CREATED,
    },
  },
};

export const REPORT_NAME_MAX_LENGTH = 120;
export const REPORT_DESCRIPTION_MAX_LENGTH = 1000;
export const REPORT_MAX_COLUMNS = 12;
export const REPORT_MAX_FILTERS = 10;
export const REPORT_MAX_RECIPIENTS = 20;
export const FILTER_VALUE_MAX_LENGTH = 200;
export const REPORT_ROW_LIMIT = 5000;
export const LAST_DAYS_MAX = 3650;
export const REPORT_JOB_BATCH_SIZE = 200;
export const REPORT_LINK_PREFIX = '/reports/custom/';
/** Days between two sends of a scheduled report. */
export const SCHEDULE_GAP_DAYS: Record<ScheduleFrequency, number> = {
  [ScheduleFrequency.NONE]: 0,
  [ScheduleFrequency.DAILY]: 1,
  [ScheduleFrequency.WEEKLY]: 7,
  [ScheduleFrequency.MONTHLY]: 30,
};
