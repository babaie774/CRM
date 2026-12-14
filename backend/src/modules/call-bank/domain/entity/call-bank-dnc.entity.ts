import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/** Phones never to call again, with why (27.10); imports skip them. */
@Entity('call_bank_dnc')
@Index('uq_call_bank_dnc_phone', ['tenantId', 'phone'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
export class CallBankDnc extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 20 })
  phone!: string;

  @Column({ type: 'varchar', length: 80 })
  reason!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;
}
