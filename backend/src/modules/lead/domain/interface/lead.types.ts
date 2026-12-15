/** UTM tags and the page the person came from (02.09). */
export interface LeadUtm {
  source?: string;
  medium?: string;
  campaign?: string;
  term?: string;
  content?: string;
  referrer?: string;
  landingUrl?: string;
}

export interface LeadListFilter {
  status?: string;
  quality?: string;
  ownerUserId?: string;
  isUnassigned?: boolean;
  campaignId?: string;
  contactId?: string;
  source?: string;
}

/** Leads per campaign: the add-on turns these into cost per lead (08.04, 08.11, 08.13). */
export interface LeadCampaignCounts {
  campaignId: string;
  total: number;
  valid: number;
  converted: number;
}

export interface LeadReferrerCount {
  referrerContactId: string;
  total: number;
  converted: number;
}
