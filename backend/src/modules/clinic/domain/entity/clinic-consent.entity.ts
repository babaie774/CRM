import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  NAME_MAX_LENGTH,
  TITLE_MAX_LENGTH,
} from '../constant/clinic.constants';
import { ConsentLevel } from '../enum';

/** A signed consent with the exact text and version that was signed (28.09). */
@Entity('clinic_consent')
@Index('idx_clinic_consent_contact', ['tenantId', 'contactId'])
export class ClinicConsent extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'service_id', type: 'uuid', nullable: true })
  serviceId!: string | null;

  @Column({ name: 'visit_id', type: 'uuid', nullable: true })
  visitId!: string | null;

  @Column({ type: 'varchar', length: TITLE_MAX_LENGTH })
  title!: string;

  @Column({ type: 'text' })
  body!: string;

  @Column({ type: 'int', default: 1 })
  version!: number;

  @Column({ name: 'signed_by_name', type: 'varchar', length: NAME_MAX_LENGTH })
  signedByName!: string;

  @Column({ name: 'signed_at', type: 'timestamptz' })
  signedAt!: Date;

  @Column({ name: 'recorded_by_user_id', type: 'uuid' })
  recordedByUserId!: string;

  @Column({ name: 'access_level', type: 'varchar', length: 10 })
  accessLevel!: ConsentLevel;
}
