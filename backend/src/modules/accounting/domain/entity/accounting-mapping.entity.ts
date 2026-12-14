import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  ACCOUNTING_CODE_MAX_LENGTH,
  ACCOUNTING_LABEL_MAX_LENGTH,
} from '../constant';
import { AccountingMappingKind } from '../enum';

/**
 * A CRM value and its code in the accounting software (26.02): a contact's
 * counterparty code, a product's item code, the revenue account, the cost
 * center, or the tax code of a tax rate.
 */
@Entity('accounting_mapping')
@Index('uq_accounting_mapping', ['tenantId', 'kind', 'localKey'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
export class AccountingMapping extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 20 })
  kind!: AccountingMappingKind;

  /** Contact id, product id, a tax rate such as "10", or "default". */
  @Column({
    name: 'local_key',
    type: 'varchar',
    length: ACCOUNTING_CODE_MAX_LENGTH,
  })
  localKey!: string;

  @Column({
    name: 'external_code',
    type: 'varchar',
    length: ACCOUNTING_CODE_MAX_LENGTH,
  })
  externalCode!: string;

  @Column({
    type: 'varchar',
    length: ACCOUNTING_LABEL_MAX_LENGTH,
    nullable: true,
  })
  label!: string | null;
}
