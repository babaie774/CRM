import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

import { OrderSource, OrderStatus } from '../enum';

/** A confirmed sale (09.08), invoiced through the finance module (09.09) and handed to service (09.10). */
@Entity('sales_order')
@Index('uq_sales_order_tenant_number', ['tenantId', 'number'], { unique: true })
@Index('idx_sales_order_tenant_contact', ['tenantId', 'contactId'])
@Index('idx_sales_order_tenant_source', ['tenantId', 'sourceType', 'sourceId'])
export class Order extends TenantOwnedEntity {
  @Column({ type: 'int' })
  number!: number;

  @Column({ type: 'varchar', length: 12, default: OrderStatus.DRAFT })
  status!: OrderStatus;

  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({
    name: 'source_type',
    type: 'varchar',
    length: 12,
    default: OrderSource.MANUAL,
  })
  sourceType!: OrderSource;

  @Column({ name: 'source_id', type: 'uuid', nullable: true })
  sourceId!: string | null;

  /** Rials, before tax; the invoice adds tax from the products. */
  @Column({ type: 'bigint', default: 0, transformer: moneyTransformer })
  total!: number;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @Column({ name: 'owner_user_id', type: 'uuid' })
  ownerUserId!: string;

  /** Who delivers the service after the sale (09.10). */
  @Column({ name: 'handoff_user_id', type: 'uuid', nullable: true })
  handoffUserId!: string | null;

  @Column({ name: 'invoice_id', type: 'uuid', nullable: true })
  invoiceId!: string | null;

  @Column({ name: 'confirmed_at', type: 'timestamptz', nullable: true })
  confirmedAt!: Date | null;

  @Column({ name: 'fulfilled_at', type: 'timestamptz', nullable: true })
  fulfilledAt!: Date | null;

  @Column({ name: 'cancelled_at', type: 'timestamptz', nullable: true })
  cancelledAt!: Date | null;

  @Column({
    name: 'cancel_reason',
    type: 'varchar',
    length: 300,
    nullable: true,
  })
  cancelReason!: string | null;
}
