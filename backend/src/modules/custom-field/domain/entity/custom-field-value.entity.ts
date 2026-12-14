import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { CustomFieldEntity } from '../enum';

export type CustomFieldScalar = string | number | boolean | string[] | null;

/** The custom field values of one record, keyed by field key. */
@Entity('custom_field_value')
@Index('uq_custom_field_value_record', ['tenantId', 'entityType', 'entityId'], {
  unique: true,
})
export class CustomFieldValue extends TenantOwnedEntity {
  @Column({ name: 'entity_type', type: 'varchar', length: 20 })
  entityType!: CustomFieldEntity;

  @Column({ name: 'entity_id', type: 'uuid' })
  entityId!: string;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  values!: Record<string, CustomFieldScalar>;
}
