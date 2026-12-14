/** Which panel user answers on which phone extension. */
export interface CallExtension {
  userId: string;
  extension: string;
}

export interface CallListFilter {
  direction?: string;
  status?: string;
  outcome?: string;
  contactId?: string;
  /** Ended or missed calls with no result yet. */
  needsResult?: boolean;
  /** Agents see only their own calls. */
  userId?: string;
}

/** Per operator figures for a period (06.13). */
export interface CallStatsRow {
  userId: string | null;
  total: number;
  inbound: number;
  outbound: number;
  answered: number;
  missed: number;
  avgWaitSeconds: number | null;
  avgTalkSeconds: number | null;
  talkSeconds: number;
}
