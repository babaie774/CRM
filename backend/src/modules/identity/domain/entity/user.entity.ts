import { RoleType } from '@modules/base/auth/domain/enum';
import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/** A person who works in a tenant's panel (12.01). */
@Entity('app_user')
@Index('uq_app_user_tenant_phone', ['tenantId', 'phone'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
@Index('idx_app_user_tenant_team', ['tenantId', 'teamId'])
export class User extends TenantOwnedEntity {
  @Column({ name: 'full_name', type: 'varchar', length: 120 })
  fullName!: string;

  @Column({ type: 'varchar', length: 20 })
  phone!: string;

  @Column({ type: 'varchar', length: 160, nullable: true })
  email!: string | null;

  @Column({
    name: 'password_hash',
    type: 'varchar',
    length: 255,
    select: false,
  })
  passwordHash!: string;

  @Column({ type: 'varchar', length: 20 })
  role!: RoleType;

  @Column({ name: 'team_id', type: 'uuid', nullable: true })
  teamId!: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ name: 'last_login_at', type: 'timestamptz', nullable: true })
  lastLoginAt!: Date | null;
}
