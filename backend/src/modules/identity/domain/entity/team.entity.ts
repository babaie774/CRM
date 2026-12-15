import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/** A working group with a leader (12.02). */
@Entity('team')
@Index('uq_team_tenant_name', ['tenantId', 'name'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
export class Team extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({ name: 'leader_user_id', type: 'uuid', nullable: true })
  leaderUserId!: string | null;
}
