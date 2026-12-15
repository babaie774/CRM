import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/** One record of a custom type (24.01). */
@Entity('object_record')
@Index('ix_object_record_type', ['tenantId', 'typeId', 'createdAt'])
@Index('ix_object_record_contact', ['tenantId', 'contactId'])
export class ObjectRecord extends TenantOwnedEntity {
  @Column({ name: 'type_id', type: 'uuid' })
  typeId!: string;

  @Column({ type: 'varchar', length: 160 })
  title!: string;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  data!: Record<string, string | number | boolean | null>;

  @Column({ type: 'varchar', length: 40 })
  state!: string;

  /** The customer the record belongs to; the portal shows it to them. */
  @Column({ name: 'contact_id', type: 'uuid', nullable: true })
  contactId!: string | null;

  @Column({ name: 'owner_user_id', type: 'uuid', nullable: true })
  ownerUserId!: string | null;

  /** Made by the customer in the portal (24.11). */
  @Column({ name: 'is_from_portal', type: 'boolean', default: false })
  isFromPortal!: boolean;
}
