import { CaseType, PlanItemStatus } from '../enum';

/** One activity of a study plan (22.03); day 0 is Saturday. */
export interface PlanItem {
  day: number;
  subject: string;
  activity: string;
  minutes: number;
}

/** The student's mark on one plan item (22.06, 22.07). */
export interface ReportEntry {
  itemIndex: number;
  status: PlanItemStatus;
  minutes: number;
  correct: number;
  wrong: number;
  blank: number;
}

/** A reusable weekly plan (22.04). */
export interface PlanTemplate {
  id: string;
  name: string;
  items: PlanItem[];
}

/** Intake questions per kind of file (19.03, 11.10). */
export type IntakeTemplates = Partial<Record<CaseType, string[]>>;
