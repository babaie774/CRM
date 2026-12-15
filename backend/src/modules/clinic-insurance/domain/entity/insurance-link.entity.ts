import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity } from 'typeorm';

import {
  INSURANCE_CODE_MAX_LENGTH,
  INSURANCE_ERROR_MAX_LENGTH,
  INSURANCE_URL_MAX_LENGTH,
} from '../constant';
import { InsuranceLinkMode } from '../enum';

/**
 * How this clinic reaches the insurers (28.14): by hand, or through a bridge
 * that holds the clinic's official access and speaks the JSON contract.
 */
@Entity({ name: 'clinic_insurance_link' })
export class InsuranceLink extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 20, default: InsuranceLinkMode.MANUAL })
  mode!: InsuranceLinkMode;

  @Column({
    name: 'base_url',
    type: 'varchar',
    length: INSURANCE_URL_MAX_LENGTH,
    nullable: true,
  })
  baseUrl!: string | null;

  /** Bearer token for the bridge; write-only. */
  @Column({ name: 'api_token', type: 'text', nullable: true, select: false })
  apiToken!: string | null;

  /** The clinic's code at the insurers (siam or center code). */
  @Column({
    name: 'center_code',
    type: 'varchar',
    length: INSURANCE_CODE_MAX_LENGTH,
    nullable: true,
  })
  centerCode!: string | null;

  @Column({
    name: 'last_error',
    type: 'varchar',
    length: INSURANCE_ERROR_MAX_LENGTH,
    nullable: true,
  })
  lastError!: string | null;
}
