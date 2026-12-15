import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  ConversationEventKind,
  ConversationStatus,
  DeliveryStatus,
  MessageDirection,
} from '../enum';

/** One chat with one person on one channel, with an owner (25.02). */
@Entity('conversation')
@Index('uq_conversation_external', ['tenantId', 'channelId', 'externalId'], {
  unique: true,
})
@Index('ix_conversation_inbox', ['tenantId', 'status', 'lastMessageAt'])
export class Conversation extends TenantOwnedEntity {
  @Column({ name: 'channel_id', type: 'uuid' })
  channelId!: string;

  /** Chat id in the messenger, or the website visitor id. */
  @Column({ name: 'external_id', type: 'varchar', length: 120 })
  externalId!: string;

  @Column({
    name: 'visitor_name',
    type: 'varchar',
    length: 120,
    nullable: true,
  })
  visitorName!: string | null;

  @Column({
    name: 'visitor_phone',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  visitorPhone!: string | null;

  @Column({ name: 'contact_id', type: 'uuid', nullable: true })
  contactId!: string | null;

  @Column({ name: 'lead_id', type: 'uuid', nullable: true })
  leadId!: string | null;

  @Column({ name: 'owner_user_id', type: 'uuid', nullable: true })
  ownerUserId!: string | null;

  @Column({ type: 'varchar', length: 12 })
  status!: ConversationStatus;

  @Column({ name: 'bot_step', type: 'int', default: 0 })
  botStep!: number;

  @Column({ name: 'bot_answers', type: 'jsonb', default: () => "'{}'" })
  botAnswers!: Record<string, string>;

  @Column({ name: 'last_message_at', type: 'timestamptz' })
  lastMessageAt!: Date;

  @Column({ name: 'last_preview', type: 'varchar', length: 120, default: '' })
  lastPreview!: string;

  /** Customer messages since staff last answered. */
  @Column({ name: 'unread_count', type: 'int', default: 0 })
  unreadCount!: number;
}

@Entity('conversation_message')
@Index('ix_conversation_message_time', [
  'tenantId',
  'conversationId',
  'createdAt',
])
export class ConversationMessage extends TenantOwnedEntity {
  @Column({ name: 'conversation_id', type: 'uuid' })
  conversationId!: string;

  @Column({ type: 'varchar', length: 8 })
  direction!: MessageDirection;

  @Column({ type: 'text' })
  body!: string;

  @Column({ name: 'author_user_id', type: 'uuid', nullable: true })
  authorUserId!: string | null;

  @Column({ name: 'external_id', type: 'varchar', length: 120, nullable: true })
  externalId!: string | null;

  @Column({ type: 'varchar', length: 10 })
  status!: DeliveryStatus;

  @Column({ type: 'varchar', length: 300, nullable: true })
  error!: string | null;
}

/** Who took, passed on, closed or linked a conversation, and why (06.12). */
@Entity('conversation_event')
@Index('ix_conversation_event', ['tenantId', 'conversationId'])
export class ConversationEvent extends TenantOwnedEntity {
  @Column({ name: 'conversation_id', type: 'uuid' })
  conversationId!: string;

  @Column({ type: 'varchar', length: 16 })
  kind!: ConversationEventKind;

  @Column({ name: 'actor_user_id', type: 'uuid', nullable: true })
  actorUserId!: string | null;

  @Column({ name: 'from_user_id', type: 'uuid', nullable: true })
  fromUserId!: string | null;

  @Column({ name: 'to_user_id', type: 'uuid', nullable: true })
  toUserId!: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  note!: string | null;
}
