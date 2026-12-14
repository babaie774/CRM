import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

const decimalTransformer = {
  to: (value: number) => value,
  from: (value: string) => Number(value),
};

/** One line of a quote or invoice (18.05). Name and price are copied from the product. */
@Entity('invoice_item')
@Index('idx_invoice_item_tenant_invoice', ['tenantId', 'invoiceId', 'position'])
export class InvoiceItem extends TenantOwnedEntity {
  @Column({ name: 'invoice_id', type: 'uuid' })
  invoiceId!: string;

  @Column({ name: 'product_id', type: 'uuid', nullable: true })
  productId!: string | null;

  @Column({ type: 'varchar', length: 300 })
  description!: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  unit!: string | null;

  @Column({
    type: 'numeric',
    precision: 12,
    scale: 3,
    transformer: decimalTransformer,
  })
  quantity!: number;

  @Column({ name: 'unit_price', type: 'bigint', transformer: moneyTransformer })
  unitPrice!: number;

  @Column({
    name: 'discount_amount',
    type: 'bigint',
    default: 0,
    transformer: moneyTransformer,
  })
  discountAmount!: number;

  @Column({ name: 'tax_rate', type: 'smallint', default: 0 })
  taxRate!: number;

  @Column({
    name: 'tax_amount',
    type: 'bigint',
    default: 0,
    transformer: moneyTransformer,
  })
  taxAmount!: number;

  @Column({ name: 'line_total', type: 'bigint', transformer: moneyTransformer })
  lineTotal!: number;

  @Column({ type: 'smallint' })
  position!: number;
}
