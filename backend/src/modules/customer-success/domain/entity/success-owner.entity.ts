import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

/** The vendor staff member who looks after one customer (29.05). Platform table. */
@Entity('success_owner')
export class SuccessOwner {
  @PrimaryColumn({ name: 'tenant_id', type: 'uuid' })
  tenantId!: string;

  @Column({ name: 'owner_user_id', type: 'uuid' })
  ownerUserId!: string;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
