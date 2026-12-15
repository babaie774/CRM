/** Manual: staff check the insurer's own site and type the result. */
export enum InsuranceLinkMode {
  MANUAL = 'manual',
  HTTP_JSON = 'http_json',
}

export enum InsurerKind {
  TAMIN = 'tamin',
  SALAMAT = 'salamat',
  ARMED_FORCES = 'armed_forces',
  SUPPLEMENTARY = 'supplementary',
  NONE = 'none',
}

export enum CoverageStatus {
  COVERED = 'covered',
  NOT_COVERED = 'not_covered',
  FAILED = 'failed',
}

export enum PrescriptionStatus {
  DRAFT = 'draft',
  REGISTERED = 'registered',
  FAILED = 'failed',
}
