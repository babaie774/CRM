import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { DealRequiredField } from '../enum';

/** A column of a pipeline, in the tenant's own order (05.02). */
@Entity('pipeline_stage')
@Index('idx_pipeline_stage_tenant_pipeline', [
  'tenantId',
  'pipelineId',
  'sortOrder',
])
export class PipelineStage extends TenantOwnedEntity {
  @Column({ name: 'pipeline_id', type: 'uuid' })
  pipelineId!: string;

  @Column({ type: 'varchar', length: 60 })
  name!: string;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder!: number;

  /** Default win chance of deals in this stage, percent (05.07). */
  @Column({ type: 'smallint', default: 0 })
  probability!: number;

  /** A deal with no move or activity for this many days is stale (05.14). */
  @Column({ name: 'stale_days', type: 'smallint', nullable: true })
  staleDays!: number | null;

  /** Fields that must be filled before a deal enters this stage (05.09). */
  @Column({ name: 'required_fields', type: 'jsonb', default: () => "'[]'" })
  requiredFields!: DealRequiredField[];
}
