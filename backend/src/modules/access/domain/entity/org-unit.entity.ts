import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { OrgUnitKind } from '../constant/access.constants';

/** A branch or a unit inside one, as a tree (16.03): Tehran branch → sales unit. */
@Entity('org_unit')
@Index('idx_org_unit_parent', ['tenantId', 'parentId'])
export class OrgUnit extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({ type: 'varchar', length: 10 })
  kind!: OrgUnitKind;

  @Column({ name: 'parent_id', type: 'uuid', nullable: true })
  parentId!: string | null;
}
