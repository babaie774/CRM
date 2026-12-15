import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { RelationCardinality } from '../enum';

/**
 * A kind of link between two sides, e.g. owner (contact) to unit, or
 * building to unit, with how many links each side may have (24.02).
 */
@Entity('relation_type')
@Index('uq_relation_type_tenant_key', ['tenantId', 'key'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
export class RelationType extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 40 })
  key!: string;

  @Column({ type: 'varchar', length: 80 })
  label!: string;

  /** The same link read from the other side, e.g. "units" / "owner". */
  @Column({ name: 'inverse_label', type: 'varchar', length: 80 })
  inverseLabel!: string;

  /** "contact" or an object type key. */
  @Column({ name: 'from_side', type: 'varchar', length: 40 })
  fromSide!: string;

  @Column({ name: 'to_side', type: 'varchar', length: 40 })
  toSide!: string;

  @Column({ type: 'varchar', length: 20 })
  cardinality!: RelationCardinality;

  @Column({ type: 'int', default: 1 })
  version!: number;
}

@Entity('record_link')
@Index('uq_record_link', ['tenantId', 'relationTypeId', 'fromId', 'toId'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
@Index('ix_record_link_to', ['tenantId', 'toId'])
export class RecordLink extends TenantOwnedEntity {
  @Column({ name: 'relation_type_id', type: 'uuid' })
  relationTypeId!: string;

  @Column({ name: 'from_id', type: 'uuid' })
  fromId!: string;

  @Column({ name: 'to_id', type: 'uuid' })
  toId!: string;
}
