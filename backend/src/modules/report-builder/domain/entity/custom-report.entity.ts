import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  REPORT_DESCRIPTION_MAX_LENGTH,
  REPORT_NAME_MAX_LENGTH,
  ReportMeasure,
  ReportSource,
  ScheduleFrequency,
} from '../constant';

import { ReportFilter } from './report-filter.interface';

/** A report a manager built without code: columns, filters, grouping (13.14), schedule (13.15). */
@Entity('custom_report')
@Index('idx_custom_report_tenant', ['tenantId', 'name'])
@Index('idx_custom_report_schedule', ['frequency', 'lastSentAt'])
export class CustomReport extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: REPORT_NAME_MAX_LENGTH })
  name!: string;

  @Column({
    type: 'varchar',
    length: REPORT_DESCRIPTION_MAX_LENGTH,
    nullable: true,
  })
  description!: string | null;

  @Column({ type: 'varchar', length: 30 })
  source!: ReportSource;

  @Column({ type: 'text', array: true, default: '{}' })
  columns!: string[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  filters!: ReportFilter[];

  /** With a group-by field the report shows one row per value with the measure. */
  @Column({ name: 'group_by', type: 'varchar', length: 60, nullable: true })
  groupBy!: string | null;

  @Column({ type: 'varchar', length: 10, default: ReportMeasure.COUNT })
  measure!: ReportMeasure;

  @Column({
    name: 'measure_field',
    type: 'varchar',
    length: 60,
    nullable: true,
  })
  measureField!: string | null;

  @Column({ type: 'varchar', length: 10, default: ScheduleFrequency.NONE })
  frequency!: ScheduleFrequency;

  @Column({
    name: 'recipient_user_ids',
    type: 'uuid',
    array: true,
    default: '{}',
  })
  recipientUserIds!: string[];

  @Column({ name: 'last_sent_at', type: 'timestamptz', nullable: true })
  lastSentAt!: Date | null;
}
