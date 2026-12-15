import { RoleType } from '@modules/base/auth/domain/enum';
import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { ObjectFieldType } from '../enum';

export interface ObjectField {
  key: string;
  label: string;
  type: ObjectFieldType;
  options: string[];
  isRequired: boolean;
  /** Shown read-only to the record's customer in the portal (24.11). */
  isPortalVisible: boolean;
}

export interface ObjectState {
  key: string;
  label: string;
  /** States this one may move to; empty = an end state (24.01). */
  next: string[];
}

/**
 * A record type the business defines, e.g. "device" or "unit", with its own
 * fields, life cycle and access (24.01).
 */
@Entity('object_type')
@Index('uq_object_type_tenant_key', ['tenantId', 'key'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
export class ObjectType extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 40 })
  key!: string;

  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  fields!: ObjectField[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  states!: ObjectState[];

  @Column({ name: 'initial_state', type: 'varchar', length: 40 })
  initialState!: string;

  /** Roles that may see records; empty = everyone. */
  @Column({
    name: 'view_roles',
    type: 'varchar',
    array: true,
    default: () => "'{}'",
  })
  viewRoles!: RoleType[];

  /** Roles that may create and change records; empty = everyone. */
  @Column({
    name: 'edit_roles',
    type: 'varchar',
    array: true,
    default: () => "'{}'",
  })
  editRoles!: RoleType[];

  /** Set when an add-on package installed it (24.04). */
  @Column({ name: 'package_key', type: 'varchar', length: 20, nullable: true })
  packageKey!: string | null;

  @Column({ type: 'int', default: 1 })
  version!: number;

  @Column({ name: 'is_archived', type: 'boolean', default: false })
  isArchived!: boolean;
}
