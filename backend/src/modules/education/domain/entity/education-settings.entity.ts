import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { DEFAULT_MISSING_REPORT_DAYS } from '../constant/education.constants';
import { IntakeTemplates, PlanTemplate } from '../interface/education.types';

/** One row per tenant: education add-on rules and templates. */
@Entity('education_settings')
@Index('uq_education_settings_tenant', ['tenantId'], { unique: true })
export class EducationSettings extends TenantOwnedEntity {
  /** Days without a daily report before a follow-up task (22.11). */
  @Column({
    name: 'missing_report_days',
    type: 'int',
    default: DEFAULT_MISSING_REPORT_DAYS,
  })
  missingReportDays!: number;

  /** A manager approves each plan before the student sees it (25.19). */
  @Column({ name: 'is_plan_review_required', type: 'boolean', default: false })
  isPlanReviewRequired!: boolean;

  /** The assistant's weekly checklist (22.10). */
  @Column({ name: 'checklist_items', type: 'jsonb', default: () => "'[]'" })
  checklistItems!: string[];

  @Column({ name: 'intake_templates', type: 'jsonb', default: () => "'{}'" })
  intakeTemplates!: IntakeTemplates;

  @Column({ name: 'plan_templates', type: 'jsonb', default: () => "'[]'" })
  planTemplates!: PlanTemplate[];
}
