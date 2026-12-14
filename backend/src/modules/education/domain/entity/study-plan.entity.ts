import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  TEXT_MAX_LENGTH,
  TITLE_MAX_LENGTH,
} from '../constant/education.constants';
import { PlanStatus } from '../enum';
import { PlanItem } from '../interface/education.types';

/**
 * A weekly study plan (22.03). Published plans are never edited: a change is
 * a new version (22.05). The student sees only published plans whose
 * publishAt has come (25.28).
 */
@Entity('study_plan')
@Index('idx_study_plan_contact', ['tenantId', 'contactId', 'weekStart'])
export class StudyPlan extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'case_id', type: 'uuid', nullable: true })
  caseId!: string | null;

  @Column({ type: 'varchar', length: TITLE_MAX_LENGTH })
  title!: string;

  /** First day (Saturday) of the week. */
  @Column({ name: 'week_start', type: 'date' })
  weekStart!: string;

  @Column({ type: 'int', default: 1 })
  version!: number;

  @Column({ name: 'previous_id', type: 'uuid', nullable: true })
  previousId!: string | null;

  @Column({ type: 'varchar', length: 12, default: PlanStatus.DRAFT })
  status!: PlanStatus;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  items!: PlanItem[];

  @Column({ type: 'varchar', length: TEXT_MAX_LENGTH, nullable: true })
  note!: string | null;

  @Column({ name: 'publish_at', type: 'timestamptz', nullable: true })
  publishAt!: Date | null;

  @Column({ name: 'published_at', type: 'timestamptz', nullable: true })
  publishedAt!: Date | null;

  @Column({
    name: 'review_note',
    type: 'varchar',
    length: TEXT_MAX_LENGTH,
    nullable: true,
  })
  reviewNote!: string | null;

  @Column({ name: 'reviewed_by_user_id', type: 'uuid', nullable: true })
  reviewedByUserId!: string | null;

  @Column({ name: 'reviewed_at', type: 'timestamptz', nullable: true })
  reviewedAt!: Date | null;

  /** First time the student opened it, and when they confirmed it (25.24). */
  @Column({ name: 'seen_at', type: 'timestamptz', nullable: true })
  seenAt!: Date | null;

  @Column({ name: 'acknowledged_at', type: 'timestamptz', nullable: true })
  acknowledgedAt!: Date | null;

  @Column({ name: 'created_by_user_id', type: 'uuid', nullable: true })
  createdByUserId!: string | null;
}
