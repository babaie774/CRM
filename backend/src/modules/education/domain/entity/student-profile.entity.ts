import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { NAME_MAX_LENGTH } from '../constant/education.constants';

/** Grade, field, school and target exam of a student (22.01). */
@Entity('student_profile')
@Index('uq_student_profile_contact', ['tenantId', 'contactId'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class StudentProfile extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ type: 'varchar', length: NAME_MAX_LENGTH, nullable: true })
  grade!: string | null;

  @Column({ type: 'varchar', length: NAME_MAX_LENGTH, nullable: true })
  field!: string | null;

  @Column({ type: 'varchar', length: NAME_MAX_LENGTH, nullable: true })
  school!: string | null;

  @Column({
    name: 'target_exam',
    type: 'varchar',
    length: NAME_MAX_LENGTH,
    nullable: true,
  })
  targetExam!: string | null;

  @Column({ name: 'target_rank', type: 'int', nullable: true })
  targetRank!: number | null;
}
