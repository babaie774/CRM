import { ConditionOperator, RuleActionType, SegmentField } from '../enum';

export interface RuleCondition {
  field: string;
  operator: ConditionOperator;
  value: string | null;
}

/**
 * One step a workflow takes. userId null means the record's owner; text
 * is the task title or the notification text.
 */
export interface RuleAction {
  type: RuleActionType;
  text?: string | null;
  userId?: string | null;
  dueInHours?: number | null;
  templateId?: string | null;
  sequenceId?: string | null;
}

export interface SequenceStep extends RuleAction {
  /** Hours after the step before it (or after enrolment, for the first). */
  delayHours: number;
}

export interface SegmentCondition {
  field: SegmentField;
  value: string;
}

export type SnapshotValue = string | number | boolean | string[] | null;

/** The fields of a record a workflow can test, plus who and what it is about. */
export interface RecordSnapshot {
  entityType: string;
  entityId: string;
  contactId: string | null;
  ownerUserId: string | null;
  fields: Record<string, SnapshotValue>;
}

export interface SegmentContact {
  id: string;
  name: string;
}
