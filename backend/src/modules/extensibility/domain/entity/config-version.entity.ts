import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { ConfigKind } from '../enum';

/** A saved copy of one piece of configuration after each change (24.05). */
@Entity('config_version')
@Index('ix_config_version_ref', ['tenantId', 'kind', 'refId', 'version'])
export class ConfigVersion extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 20 })
  kind!: ConfigKind;

  @Column({ name: 'ref_id', type: 'uuid' })
  refId!: string;

  @Column({ type: 'int' })
  version!: number;

  @Column({ type: 'jsonb' })
  snapshot!: Record<string, unknown>;

  @Column({ type: 'varchar', length: 200, nullable: true })
  note!: string | null;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy!: string | null;
}
