import { AccessSection, RoleType } from '@modules/base/auth/domain/enum';
import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { SectionAccess } from '@modules/base/request-context/domain/interface';

import { Column, Entity, Index } from 'typeorm';

/**
 * A role the organization defines itself, such as "branch supervisor":
 * per section, the allowed actions and whose records it sees, plus fields
 * it may not see (12.13, 12.04, 12.05).
 */
@Entity('custom_role')
@Index('uq_custom_role_tenant_name', ['tenantId', 'name'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class CustomRole extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({ type: 'varchar', length: 300, nullable: true })
  description!: string | null;

  /**
   * The built-in role users of this role sign in with. It decides the
   * settings screens; the sections below decide the records.
   */
  @Column({ name: 'base_role', type: 'varchar', length: 20 })
  baseRole!: RoleType;

  @Column({ type: 'jsonb', default: {} })
  sections!: Partial<Record<AccessSection, SectionAccess>>;

  @Column({ name: 'hidden_fields', type: 'jsonb', default: {} })
  hiddenFields!: Partial<Record<AccessSection, string[]>>;
}
