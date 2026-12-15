/** Where an outside lead comes from (02.13). */
export enum LeadSourceKind {
  /** Instagram and Facebook lead ads, through Meta's leadgen webhook. */
  INSTAGRAM = 'instagram',
  DIVAR = 'divar',
  SHEYPOOR = 'sheypoor',
  /** Any other site or a bridge that posts the same JSON. */
  OTHER = 'other',
}

export enum LeadSourceEventStatus {
  CREATED = 'created',
  /** The same outside id came again; nothing new was made. */
  DUPLICATE = 'duplicate',
  FAILED = 'failed',
}
