import { LeadForm, LeadFormSubmission } from '../entity';

import { LeadFormStats } from './lead-form.types';

export interface LeadFormRepositoryPort {
  findAll(): Promise<LeadForm[]>;
  findById(id: string): Promise<LeadForm | null>;
  count(): Promise<number>;
  create(values: Partial<LeadForm>): Promise<LeadForm>;
  save(form: LeadForm): Promise<LeadForm>;
  softDelete(id: string): Promise<void>;
  /** Public lookup: not scoped, the token picks the tenant. */
  findActiveByToken(token: string): Promise<LeadForm | null>;
}

export const LEAD_FORM_REPOSITORY_TOKEN = Symbol('LEAD_FORM_REPOSITORY_TOKEN');

export interface LeadFormSubmissionRepositoryPort {
  add(values: Partial<LeadFormSubmission>): Promise<void>;
  countSince(formId: string, ipHash: string, since: Date): Promise<number>;
  statsSince(formIds: string[], since: Date): Promise<LeadFormStats[]>;
}

export const LEAD_FORM_SUBMISSION_REPOSITORY_TOKEN = Symbol(
  'LEAD_FORM_SUBMISSION_REPOSITORY_TOKEN'
);
