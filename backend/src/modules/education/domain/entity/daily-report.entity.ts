import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { TEXT_MAX_LENGTH } from '../constant/education.constants';
import { ReportAuthor } from '../enum';
import { ReportEntry } from '../interface/education.types';

/** A student's day: plan marks, study time, tests and summary (22.06–22.09). */
@Entity('daily_report')
@Index('uq_daily_report_day', ['tenantId', 'contactId', 'reportDate'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class DailyReport extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'plan_id', type: 'uuid', nullable: true })
  planId!: string | null;

  @Column({ name: 'report_date', type: 'date' })
  reportDate!: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  entries!: ReportEntry[];

  @Column({ name: 'study_minutes', type: 'int', default: 0 })
  studyMinutes!: number;

  @Column({ name: 'test_count', type: 'int', default: 0 })
  testCount!: number;

  @Column({ name: 'correct_count', type: 'int', default: 0 })
  correctCount!: number;

  @Column({ type: 'varchar', length: TEXT_MAX_LENGTH, nullable: true })
  summary!: string | null;

  @Column({
    name: 'delay_reason',
    type: 'varchar',
    length: TEXT_MAX_LENGTH,
    nullable: true,
  })
  delayReason!: string | null;

  @Column({ type: 'varchar', length: TEXT_MAX_LENGTH, nullable: true })
  feedback!: string | null;

  @Column({ name: 'feedback_by_user_id', type: 'uuid', nullable: true })
  feedbackByUserId!: string | null;

  @Column({ name: 'feedback_at', type: 'timestamptz', nullable: true })
  feedbackAt!: Date | null;

  @Column({ type: 'varchar', length: 10, default: ReportAuthor.STUDENT })
  author!: ReportAuthor;
}
