/** What a saved lead tells about how its contact came in (25.08). */
export interface LeadTouchInput {
  leadId: string;
  contactId: string;
  campaignId: string | null;
  referrerContactId: string | null;
  source: string | null;
}

/** Lets lead routing keep each new campaign, referral or source as a touch. */
export interface CampaignTouchPort {
  recordLeadTouch(input: LeadTouchInput): Promise<void>;
}

export const CAMPAIGN_TOUCH_PORT = Symbol('CAMPAIGN_TOUCH_PORT');
