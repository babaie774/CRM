import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/** A user works in one or more branches or units (16.03). */
@Entity('org_unit_member')
@Index('uq_org_unit_member', ['tenantId', 'unitId', 'userId'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
@Index('idx_org_unit_member_user', ['tenantId', 'userId'])
export class OrgUnitMember extends TenantOwnedEntity {
  @Column({ name: 'unit_id', type: 'uuid' })
  unitId!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;
}
