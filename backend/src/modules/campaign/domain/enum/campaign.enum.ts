/** Where a campaign runs (08.02). */
export enum CampaignChannel {
  INSTAGRAM = 'instagram',
  WEBSITE = 'website',
  SEARCH_ADS = 'search_ads',
  SMS = 'sms',
  MESSENGER = 'messenger',
  OUTDOOR = 'outdoor',
  EVENT = 'event',
  REFERRAL = 'referral',
  OTHER = 'other',
}

export enum CampaignStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PAUSED = 'paused',
  ENDED = 'ended',
}

/** What brought a customer one step closer (25.08). */
export enum TouchKind {
  CAMPAIGN = 'campaign',
  REFERRAL = 'referral',
  SOURCE = 'source',
}

/** How revenue is shared between a customer's touches (25.08). */
export enum AttributionModel {
  FIRST = 'first',
  LAST = 'last',
  LINEAR = 'linear',
  POSITION = 'position',
}
