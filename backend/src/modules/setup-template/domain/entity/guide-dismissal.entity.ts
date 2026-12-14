import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { GUIDE_KEY_MAX_LENGTH } from '../constant';

/** A page guide a user closed (15.10); it stays closed for them. */
@Entity({ name: 'guide_dismissal' })
@Index('uq_guide_dismissal_user_key', ['tenantId', 'userId', 'key'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class GuideDismissal extends TenantOwnedEntity {
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ type: 'varchar', length: GUIDE_KEY_MAX_LENGTH })
  key!: string;
}
