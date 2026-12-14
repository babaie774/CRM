import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { MessageChannel } from '../enum';

/** A reusable SMS or email text with {{placeholders}} (06.16). */
@Entity('message_template')
@Index('uq_message_template_tenant_name', ['tenantId', 'name'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
export class MessageTemplate extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({ type: 'varchar', length: 10 })
  channel!: MessageChannel;

  /** Email only. */
  @Column({ type: 'varchar', length: 200, nullable: true })
  subject!: string | null;

  @Column({ type: 'text' })
  body!: string;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
}
