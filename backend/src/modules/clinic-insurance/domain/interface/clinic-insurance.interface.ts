import { TenantStorePort } from '@modules/base/repository/domain/interface';

import { PrescriptionItem } from '../entity';
import { InsurerKind } from '../enum';

export type ClinicInsuranceStorePort = TenantStorePort;
export const CLINIC_INSURANCE_STORE_PORT = Symbol(
  'CLINIC_INSURANCE_STORE_PORT'
);

/** The saved link's write-only token. */
export interface InsuranceLinkRepositoryPort {
  findToken(linkId: string): Promise<string | null>;
  saveToken(linkId: string, token: string | null): Promise<void>;
}
export const INSURANCE_LINK_REPOSITORY_TOKEN = Symbol(
  'INSURANCE_LINK_REPOSITORY_TOKEN'
);

export interface InsuranceEndpoint {
  baseUrl: string;
  apiToken: string | null;
  centerCode: string | null;
}

export interface EligibilityQuery {
  insurer: InsurerKind;
  nationalCode: string;
}

export interface EligibilityResult {
  isCovered: boolean;
  planName: string | null;
  coverPercent: number | null;
  /** YYYY-MM-DD. */
  validUntil: string | null;
  message: string | null;
}

export interface PrescriptionSubmission {
  idempotencyKey: string;
  insurer: InsurerKind;
  nationalCode: string;
  doctorCode: string;
  items: PrescriptionItem[];
  note: string | null;
}

/** The bridge to the insurers' systems (28.14). */
export interface InsuranceGatewayPort {
  checkEligibility(
    endpoint: InsuranceEndpoint,
    query: EligibilityQuery
  ): Promise<EligibilityResult>;
  /** The insurer's tracking code. */
  submitPrescription(
    endpoint: InsuranceEndpoint,
    prescription: PrescriptionSubmission
  ): Promise<string>;
}
export const INSURANCE_GATEWAY_PORT = Symbol('INSURANCE_GATEWAY_PORT');
