import { RoleType } from '@modules/base/auth/domain/enum';
import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { CustomFieldEntity, CustomFieldType } from '../enum';

export interface CustomFieldCondition {
  /** Show the field only when this other field ... */
  fieldKey: string;
  /** ... has this value (11.07). */
  equals: string;
}

/**
 * A field the tenant adds to a record type (11.01-11.12). The key and type
 * never change after creation and a field is archived, not deleted, so old
 * values keep their meaning (11.11).
 */
@Entity('custom_field_definition')
@Index('uq_custom_field_tenant_entity_key', ['tenantId', 'entityType', 'key'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
export class CustomFieldDefinition extends TenantOwnedEntity {
  @Column({ name: 'entity_type', type: 'varchar', length: 20 })
  entityType!: CustomFieldEntity;

  @Column({ type: 'varchar', length: 40 })
  key!: string;

  @Column({ type: 'varchar', length: 60 })
  label!: string;

  @Column({ type: 'varchar', length: 20 })
  type!: CustomFieldType;

  @Column({ type: 'text', array: true, default: () => "'{}'" })
  options!: string[];

  @Column({ name: 'is_required', type: 'boolean', default: false })
  isRequired!: boolean;

  /** Shown, read-only, in the customer portal (21.11). */
  @Column({ name: 'is_portal_visible', type: 'boolean', default: false })
  isPortalVisible!: boolean;

  /** Form section the field sits in (11.09). */
  @Column({ type: 'varchar', length: 40, nullable: true })
  section!: string | null;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder!: number;

  /** Short guidance under the field (15.10). */
  @Column({ name: 'help_text', type: 'varchar', length: 200, nullable: true })
  helpText!: string | null;

  /** Roles that may see and fill it; empty = everyone (11.12). */
  @Column({
    name: 'visible_roles',
    type: 'varchar',
    array: true,
    default: () => "'{}'",
  })
  visibleRoles!: RoleType[];

  @Column({ type: 'jsonb', nullable: true })
  condition!: CustomFieldCondition | null;

  /** Computed fields only, e.g. "quantity * unit_price - discount" (11.06). */
  @Column({ type: 'varchar', length: 200, nullable: true })
  formula!: string | null;

  @Column({ name: 'is_archived', type: 'boolean', default: false })
  isArchived!: boolean;

  /** Deal fields: a deal can't enter these pipeline stages while it is empty (11.08). */
  @Column({
    name: 'required_stage_ids',
    type: 'uuid',
    array: true,
    default: () => "'{}'",
  })
  requiredStageIds!: string[];
}
