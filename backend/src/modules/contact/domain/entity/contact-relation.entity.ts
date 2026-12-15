import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/** A link between two contacts: parent, spouse, colleague, referrer (01.04). */
@Entity('contact_relation')
@Index('idx_contact_relation_tenant_contact', ['tenantId', 'contactId'])
export class ContactRelation extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'related_contact_id', type: 'uuid' })
  relatedContactId!: string;

  @Column({ name: 'relation_type', type: 'varchar', length: 40 })
  relationType!: string;
}
