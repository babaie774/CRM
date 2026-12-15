/** The lead facts routing and scoring read (a subset of the core snapshot). */
export interface RoutableLead {
  status: string;
  quality: string;
  channel: string;
  source: string | null;
  campaignId: string | null;
  city: string | null;
  topic: string | null;
  readiness: string | null;
  timeframe: string | null;
  budget: number | null;
  hasNeed: boolean;
  interestCount: number;
}
