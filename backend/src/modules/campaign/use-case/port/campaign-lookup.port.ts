/** What web forms and routing read about campaigns (02.08, 02.09). */
export interface CampaignLookupPort {
  exists(id: string): Promise<boolean>;
  /** The campaign whose UTM value this is, case ignored (02.09). */
  findIdByUtm(utmCampaign: string): Promise<string | null>;
}

export const CAMPAIGN_LOOKUP_PORT = Symbol('CAMPAIGN_LOOKUP_PORT');
