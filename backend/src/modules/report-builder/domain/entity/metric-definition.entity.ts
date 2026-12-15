import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  REPORT_DESCRIPTION_MAX_LENGTH,
  REPORT_NAME_MAX_LENGTH,
  ReportMeasure,
  ReportSource,
} from '../constant';

import { ReportFilter } from './report-filter.interface';

/**
 * A written definition of a measure (13.16), e.g. "effective call" = activities
 * of type call with an answered outcome and at least 1 minute. The filters are
 * the exact rule, and the same rule computes the value.
 */
@Entity('metric_definition')
@Index('idx_metric_definition_tenant', ['tenantId', 'name'])
export class MetricDefinition extends TenantOwnedEntity {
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

  @Column({ type: 'jsonb', default: () => "'[]'" })
  filters!: ReportFilter[];

  @Column({ type: 'varchar', length: 10, default: ReportMeasure.COUNT })
  measure!: ReportMeasure;

  @Column({
    name: 'measure_field',
    type: 'varchar',
    length: 60,
    nullable: true,
  })
  measureField!: string | null;

  /** Date field that a period (from, to) applies to. */
  @Column({ name: 'date_field', type: 'varchar', length: 60, nullable: true })
  dateField!: string | null;
}
