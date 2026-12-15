import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/**
 * A sales agent or country representative: a contact who signs in to the
 * portal and sees only the customers, sales and commission given to them
 * (25.10).
 */
@Entity('reseller')
@Index('uq_reseller_contact', ['tenantId', 'contactId'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class Reseller extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  /** Country, province or city the reseller covers. */
  @Column({ type: 'varchar', length: 60, nullable: true })
  region!: string | null;

  /** Percent of what their customers pay. */
  @Column({
    name: 'commission_rate',
    type: 'numeric',
    precision: 5,
    scale: 2,
    default: 0,
    transformer: { to: (value: number) => value, from: Number },
  })
  commissionRate!: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ type: 'varchar', length: 500, nullable: true })
  note!: string | null;
}

/** A customer given to one reseller; a customer has at most one. */
@Entity('reseller_customer')
@Index('uq_reseller_customer_contact', ['tenantId', 'contactId'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
@Index('ix_reseller_customer_reseller', ['tenantId', 'resellerId'])
export class ResellerCustomer extends TenantOwnedEntity {
  @Column({ name: 'reseller_id', type: 'uuid' })
  resellerId!: string;

  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'assigned_at', type: 'timestamptz' })
  assignedAt!: Date;
}
