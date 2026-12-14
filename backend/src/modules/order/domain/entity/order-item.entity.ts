import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import {
  decimalTransformer,
  moneyTransformer,
} from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

/** One line of an order; after fulfilment it is an active service of the customer (09.10). */
@Entity('sales_order_item')
@Index('idx_sales_order_item_tenant_order', ['tenantId', 'orderId', 'position'])
export class OrderItem extends TenantOwnedEntity {
  @Column({ name: 'order_id', type: 'uuid' })
  orderId!: string;

  @Column({ name: 'product_id', type: 'uuid', nullable: true })
  productId!: string | null;

  @Column({ type: 'varchar', length: 300 })
  description!: string;

  @Column({
    type: 'numeric',
    precision: 12,
    scale: 3,
    transformer: decimalTransformer,
  })
  quantity!: number;

  @Column({ name: 'unit_price', type: 'bigint', transformer: moneyTransformer })
  unitPrice!: number;

  @Column({ name: 'line_total', type: 'bigint', transformer: moneyTransformer })
  lineTotal!: number;

  @Column({ type: 'smallint' })
  position!: number;
}
