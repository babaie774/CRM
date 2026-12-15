import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

/** A product or service the tenant sells (09). Prices are rials. */
@Entity('product')
@Index('idx_product_tenant_name', ['tenantId', 'name'])
@Index('uq_product_tenant_sku', ['tenantId', 'sku'], {
  unique: true,
  where: 'sku IS NOT NULL AND deleted_at IS NULL',
})
export class Product extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 160 })
  name!: string;

  @Column({ type: 'varchar', length: 60, nullable: true })
  sku!: string | null;

  @Column({ type: 'varchar', length: 60, nullable: true })
  category!: string | null;

  /** Unit name shown on invoices: piece, hour, session ... */
  @Column({ type: 'varchar', length: 30, nullable: true })
  unit!: string | null;

  @Column({
    name: 'unit_price',
    type: 'bigint',
    default: 0,
    transformer: moneyTransformer,
  })
  unitPrice!: number;

  /** The base price holds until this day; after it the price needs a check (09.02). */
  @Column({ name: 'price_valid_until', type: 'date', nullable: true })
  priceValidUntil!: string | null;

  /** VAT percent applied by default on invoice lines. */
  @Column({ name: 'tax_rate', type: 'smallint', default: 0 })
  taxRate!: number;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
}
