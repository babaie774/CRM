export interface LeadFunnel {
  leads: number;
  responded: number;
  valid: number;
  converted: number;
  lost: number;
  invalid: number;
}

export interface DealFunnel {
  opened: number;
  won: number;
  lost: number;
  wonAmount: number;
}

export interface LeadGroupFigures {
  leads: number;
  valid: number;
  converted: number;
}

export interface SourceRow extends LeadGroupFigures {
  source: string;
}

export interface CampaignRow extends LeadGroupFigures {
  campaignId: string;
  name: string;
  spent: number;
}

export interface ExpertLeadRow extends LeadGroupFigures {
  userId: string;
  responded: number;
  onTime: number;
  lost: number;
  medianResponseSeconds: number | null;
}

export interface ExpertDealRow {
  userId: string;
  won: number;
  wonAmount: number;
  open: number;
  calls: number;
}

export interface CountRow {
  label: string | null;
  count: number;
}

export interface StageRow {
  stageId: string;
  name: string;
  sortOrder: number;
  entered: number;
  advanced: number;
  lost: number;
  avgSecondsInStage: number | null;
  openNow: number;
  staleNow: number;
  openValue: number;
}

export interface DurationFigures {
  count: number;
  avgDays: number | null;
  medianDays: number | null;
}

export interface ForecastRow {
  bucket: string;
  count: number;
  value: number;
  weighted: number;
}

export interface TargetActuals {
  wonAmount: number;
  wonDeals: number;
  convertedLeads: number;
}
