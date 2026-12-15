import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/**
 * A parent and one child (21.09). Each switch opens one part of the child's
 * record to the parent in the portal (21.10); counselor notes never are.
 */
@Entity('guardian_link')
@Index(
  'uq_guardian_link_pair',
  ['tenantId', 'parentContactId', 'studentContactId'],
  { unique: true, where: '"deleted_at" IS NULL' }
)
@Index('idx_guardian_link_student', ['tenantId', 'studentContactId'])
export class GuardianLink extends TenantOwnedEntity {
  @Column({ name: 'parent_contact_id', type: 'uuid' })
  parentContactId!: string;

  @Column({ name: 'student_contact_id', type: 'uuid' })
  studentContactId!: string;

  @Column({ name: 'can_see_plans', type: 'boolean', default: true })
  canSeePlans!: boolean;

  @Column({ name: 'can_see_reports', type: 'boolean', default: false })
  canSeeReports!: boolean;

  @Column({ name: 'can_see_progress', type: 'boolean', default: true })
  canSeeProgress!: boolean;

  @Column({ name: 'can_see_services', type: 'boolean', default: true })
  canSeeServices!: boolean;
}
