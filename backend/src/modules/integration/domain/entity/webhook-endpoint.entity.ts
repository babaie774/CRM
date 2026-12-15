import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/** A URL of another system that gets record changes (16.05). */
@Entity('webhook_endpoint')
@Index('idx_webhook_endpoint_tenant', ['tenantId', 'isActive'])
export class WebhookEndpoint extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 500 })
  url!: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  description!: string | null;

  /** Event names like contact.create, or "*" for all. */
  @Column({ type: 'text', array: true, default: () => "'{}'" })
  events!: string[];

  /** HMAC key the receiver checks X-CRM-Signature with. */
  @Column({ type: 'varchar', length: 80 })
  secret!: string;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ name: 'created_by_user_id', type: 'uuid' })
  createdByUserId!: string;
}
