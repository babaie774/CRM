import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

/** Part of a payment settled against one invoice (18.08). */
@Entity('payment_allocation')
@Index('idx_payment_allocation_tenant_invoice', ['tenantId', 'invoiceId'])
@Index('idx_payment_allocation_tenant_payment', ['tenantId', 'paymentId'])
export class PaymentAllocation extends TenantOwnedEntity {
  @Column({ name: 'payment_id', type: 'uuid' })
  paymentId!: string;

  @Column({ name: 'invoice_id', type: 'uuid' })
  invoiceId!: string;

  @Column({ type: 'bigint', transformer: moneyTransformer })
  amount!: number;
}
