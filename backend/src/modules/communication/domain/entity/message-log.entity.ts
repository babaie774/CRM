import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { MessageChannel, MessageStatus } from '../enum';

/** Every message the system sent or tried to send (06.10). */
@Entity('message_log')
@Index('idx_message_log_tenant_contact', ['tenantId', 'contactId', 'createdAt'])
@Index('idx_message_log_tenant_related', [
  'tenantId',
  'relatedType',
  'relatedId',
])
export class MessageLog extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 10 })
  channel!: MessageChannel;

  @Column({ type: 'varchar', length: 160 })
  recipient!: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  subject!: string | null;

  @Column({ type: 'text' })
  body!: string;

  @Column({ type: 'varchar', length: 10 })
  status!: MessageStatus;

  @Column({
    name: 'provider_message_id',
    type: 'varchar',
    length: 80,
    nullable: true,
  })
  providerMessageId!: string | null;

  @Column({ type: 'varchar', length: 300, nullable: true })
  error!: string | null;

  @Column({ name: 'template_id', type: 'uuid', nullable: true })
  templateId!: string | null;

  @Column({ name: 'contact_id', type: 'uuid', nullable: true })
  contactId!: string | null;

  /** null when the system sent it (a reminder job). */
  @Column({ name: 'sent_by_user_id', type: 'uuid', nullable: true })
  sentByUserId!: string | null;

  @Column({ name: 'related_type', type: 'varchar', length: 30, nullable: true })
  relatedType!: string | null;

  @Column({ name: 'related_id', type: 'uuid', nullable: true })
  relatedId!: string | null;
}
