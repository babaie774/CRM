import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/** The custom role a user works with; at most one per user (12.13). */
@Entity('user_custom_role')
@Index('uq_user_custom_role_user', ['tenantId', 'userId'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
@Index('idx_user_custom_role_role', ['tenantId', 'roleId'])
export class UserCustomRole extends TenantOwnedEntity {
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ name: 'role_id', type: 'uuid' })
  roleId!: string;
}
