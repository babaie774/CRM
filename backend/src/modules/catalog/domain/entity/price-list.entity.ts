import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

export interface PriceListItem {
  productId: string;
  /** Rials. */
  unitPrice: number;
}

/**
 * Prices for one customer group, contract or campaign (09.03). A list applies
 * to contacts with its tag, to the contacts it names, or to everyone when it
 * has neither; between its dates. The highest priority wins.
 */
@Entity('price_list')
@Index('idx_price_list_tenant_active', ['tenantId', 'isActive'])
export class PriceList extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 120 })
  name!: string;

  /** Contacts with this tag (the customer group). */
  @Column({ name: 'contact_tag', type: 'varchar', length: 40, nullable: true })
  contactTag!: string | null;

  /** Contacts of a contract or a special deal. */
  @Column({
    name: 'contact_ids',
    type: 'uuid',
    array: true,
    default: () => "'{}'",
  })
  contactIds!: string[];

  @Column({ name: 'valid_from', type: 'date', nullable: true })
  validFrom!: string | null;

  @Column({ name: 'valid_to', type: 'date', nullable: true })
  validTo!: string | null;

  @Column({ type: 'smallint', default: 0 })
  priority!: number;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  items!: PriceListItem[];

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
}

/** One row per business: the discount an expert may give alone (09.04, 12.06). */
@Entity('pricing_settings')
@Index('uq_pricing_settings_tenant', ['tenantId'], { unique: true })
export class PricingSettings extends TenantOwnedEntity {
  /** Percent of a line; above it a manager approves. Null means no limit. */
  @Column({ name: 'max_discount_percent', type: 'smallint', nullable: true })
  maxDiscountPercent!: number | null;
}
