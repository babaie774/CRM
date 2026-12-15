import { RoleType } from '@modules/base/auth/domain/enum';
import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

export interface LayoutSection {
  title: string;
  fieldKeys: string[];
}

/** How one role sees a record type: a short summary or full detail (24.03). */
@Entity('record_layout')
@Index('uq_record_layout', ['tenantId', 'typeId', 'role'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
export class RecordLayout extends TenantOwnedEntity {
  @Column({ name: 'type_id', type: 'uuid' })
  typeId!: string;

  @Column({ type: 'varchar', length: 20 })
  role!: RoleType;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  sections!: LayoutSection[];

  /** Summary layouts hide the change history and relations. */
  @Column({ name: 'is_summary', type: 'boolean', default: false })
  isSummary!: boolean;

  @Column({ type: 'int', default: 1 })
  version!: number;
}
