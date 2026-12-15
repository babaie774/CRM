import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  FINANCE_ADDRESS_MAX_LENGTH,
  FINANCE_CODE_MAX_LENGTH,
  FINANCE_MERCHANT_MAX_LENGTH,
  FINANCE_NAME_MAX_LENGTH,
  FINANCE_NOTE_MAX_LENGTH,
  FINANCE_TOKEN_MAX_LENGTH,
  FINANCE_URL_MAX_LENGTH,
} from '../constant';

/**
 * One row per tenant: the seller on official invoices (18.15), the business's
 * own online payment merchant (18.16) and the tax system link (18.18).
 */
@Entity('finance_settings')
@Index('uq_finance_settings_tenant', ['tenantId'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
export class FinanceSettings extends TenantOwnedEntity {
  @Column({
    name: 'legal_name',
    type: 'varchar',
    length: FINANCE_NAME_MAX_LENGTH,
    nullable: true,
  })
  legalName!: string | null;

  /** Economic code, the seller's tax number. */
  @Column({
    name: 'economic_code',
    type: 'varchar',
    length: FINANCE_CODE_MAX_LENGTH,
    nullable: true,
  })
  economicCode!: string | null;

  @Column({
    name: 'national_id',
    type: 'varchar',
    length: FINANCE_CODE_MAX_LENGTH,
    nullable: true,
  })
  nationalId!: string | null;

  @Column({
    name: 'registration_no',
    type: 'varchar',
    length: FINANCE_CODE_MAX_LENGTH,
    nullable: true,
  })
  registrationNo!: string | null;

  @Column({
    name: 'postal_code',
    type: 'varchar',
    length: FINANCE_CODE_MAX_LENGTH,
    nullable: true,
  })
  postalCode!: string | null;

  @Column({
    type: 'varchar',
    length: FINANCE_CODE_MAX_LENGTH,
    nullable: true,
  })
  phone!: string | null;

  @Column({
    type: 'varchar',
    length: FINANCE_ADDRESS_MAX_LENGTH,
    nullable: true,
  })
  address!: string | null;

  /** Printed under every official invoice: bank account, terms. */
  @Column({
    name: 'invoice_footer',
    type: 'varchar',
    length: FINANCE_NOTE_MAX_LENGTH,
    nullable: true,
  })
  invoiceFooter!: string | null;

  /** The business's own Zarinpal merchant id; null turns online payment off. */
  @Column({
    name: 'merchant_id',
    type: 'varchar',
    length: FINANCE_MERCHANT_MAX_LENGTH,
    nullable: true,
  })
  merchantId!: string | null;

  @Column({ name: 'is_tax_enabled', type: 'boolean', default: false })
  isTaxEnabled!: boolean;

  /** Fiscal memory id . */
  @Column({
    name: 'tax_memory_id',
    type: 'varchar',
    length: FINANCE_CODE_MAX_LENGTH,
    nullable: true,
  })
  taxMemoryId!: string | null;

  /** Product or service id used for every line. */
  @Column({
    name: 'tax_service_id',
    type: 'varchar',
    length: FINANCE_CODE_MAX_LENGTH,
    nullable: true,
  })
  taxServiceId!: string | null;

  /** The bridge that signs and sends to the tax system (a trusted provider). */
  @Column({
    name: 'tax_bridge_url',
    type: 'varchar',
    length: FINANCE_URL_MAX_LENGTH,
    nullable: true,
  })
  taxBridgeUrl!: string | null;

  /** Bearer token for the bridge; never returned by the API. */
  @Column({
    name: 'tax_bridge_token',
    type: 'varchar',
    length: FINANCE_TOKEN_MAX_LENGTH,
    nullable: true,
    select: false,
  })
  taxBridgeToken!: string | null;

  /** Next serial for the tax id; one sequence per memory id. */
  @Column({ name: 'tax_serial', type: 'bigint', default: 0 })
  taxSerial!: string;
}
