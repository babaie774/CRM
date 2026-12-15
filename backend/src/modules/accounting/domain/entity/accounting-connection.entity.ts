import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  ACCOUNTING_NAME_MAX_LENGTH,
  ACCOUNTING_TOKEN_MAX_LENGTH,
  ACCOUNTING_URL_MAX_LENGTH,
} from '../constant';
import {
  AccountingCurrency,
  AccountingOwner,
  AccountingProvider,
  AccountingRounding,
  AccountingPreset,
} from '../enum';

/** Who is the master of each kind of data (26.05). Invoices always start in the CRM. */
export interface AccountingOwnership {
  counterparty: AccountingOwner;
  product: AccountingOwner;
  payment: AccountingOwner;
}

/** The tenant's link to its accounting software: one per tenant (26.01). */
@Entity('accounting_connection')
@Index('uq_accounting_connection_tenant', ['tenantId'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
export class AccountingConnection extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: ACCOUNTING_NAME_MAX_LENGTH })
  name!: string;

  @Column({ type: 'varchar', length: 20 })
  provider!: AccountingProvider;

  @Column({ name: 'is_active', type: 'boolean', default: false })
  isActive!: boolean;

  @Column({
    name: 'base_url',
    type: 'varchar',
    length: ACCOUNTING_URL_MAX_LENGTH,
    nullable: true,
  })
  baseUrl!: string | null;

  /** Bearer token for the API; never returned by the API. */
  @Column({
    name: 'api_token',
    type: 'varchar',
    length: ACCOUNTING_TOKEN_MAX_LENGTH,
    nullable: true,
    select: false,
  })
  apiToken!: string | null;

  @Column({ type: 'varchar', length: 3, default: AccountingCurrency.IRR })
  currency!: AccountingCurrency;

  /** Export layout and starting codes of a known package (26.11). */
  @Column({ type: 'varchar', length: 20, default: AccountingPreset.GENERIC })
  preset!: AccountingPreset;

  @Column({ type: 'varchar', length: 10, default: AccountingRounding.HALF_UP })
  rounding!: AccountingRounding;

  @Column({ type: 'jsonb' })
  ownership!: AccountingOwnership;

  @Column({
    name: 'settlements_pulled_at',
    type: 'timestamptz',
    nullable: true,
  })
  settlementsPulledAt!: Date | null;

  @Column({ name: 'last_reconciled_at', type: 'timestamptz', nullable: true })
  lastReconciledAt!: Date | null;
}
