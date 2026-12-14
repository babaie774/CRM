import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { DEPARTMENT_MAX_LENGTH } from '../constant/clinic.constants';
import { ClinicRole } from '../enum';

/** A user's job in the clinic and whether they may read clinical data (28.08). */
@Entity('clinic_member')
@Index('uq_clinic_member_user', ['tenantId', 'userId'], { unique: true })
export class ClinicMember extends TenantOwnedEntity {
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ type: 'varchar', length: 12 })
  role!: ClinicRole;

  @Column({ type: 'varchar', length: DEPARTMENT_MAX_LENGTH, nullable: true })
  department!: string | null;

  @Column({ name: 'can_see_clinical', type: 'boolean', default: false })
  canSeeClinical!: boolean;
}
