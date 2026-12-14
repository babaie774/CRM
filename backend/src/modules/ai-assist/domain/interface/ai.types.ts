export interface QualityCriterion {
  key: string;
  label: string;
  weight: number;
}

/** A fact or quote an AI output rests on, shown next to it (14.09). */
export interface Evidence {
  label: string;
  value: string;
}

export interface NextStep {
  text: string;
  inDays: number;
}

export type AiOutput = Record<string, unknown>;

export interface AiEndpoint {
  baseUrl: string;
  apiKey: string | null;
  model: string;
}

export interface ChatResult {
  data: AiOutput;
  model: string;
}

/** One open lead or deal with a score and the reasons behind it (14.05, 14.06). */
export interface ScoredItem {
  id: string;
  title: string;
  ownerUserId: string | null;
  score: number;
  factors: Evidence[];
}

export interface CallContext {
  id: string;
  userId: string | null;
  contactId: string | null;
  leadId: string | null;
  customerNumber: string;
  recordingUrl: string | null;
  startedAt: Date;
}

export interface SubjectContext {
  id: string;
  ownerUserId: string | null;
  contactId: string;
  facts: Evidence[];
}

export interface MetricRow {
  userId: string | null;
  leads: number;
  leadsPrev: number;
  won: number;
  wonPrev: number;
  lost: number;
  lostPrev: number;
  dealsWon: number;
  dealsWonPrev: number;
  dealValue: number;
  dealValuePrev: number;
  calls: number;
  callsPrev: number;
}

export interface DateRange {
  from: Date;
  to: Date;
}
