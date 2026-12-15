import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { BotField, ChannelKind } from '../enum';

export interface BotQuestion {
  field: BotField;
  prompt: string;
}

/** Secrets of a messenger bot; never sent back to the panel. */
export interface ChannelCredentials {
  /** Telegram, Bale, Eitaa and Rubika bot token. */
  botToken?: string;
  /** WhatsApp Cloud API. */
  phoneNumberId?: string;
  accessToken?: string;
  verifyToken?: string;
}

/** One connected channel of the shared inbox (06.11, 06.17, 25.02). */
@Entity('inbox_channel')
@Index('uq_inbox_channel_token', ['token'], { unique: true })
export class InboxChannel extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 80 })
  name!: string;

  @Column({ type: 'varchar', length: 20 })
  kind!: ChannelKind;

  /** Secret part of the webhook and website chat address. */
  @Column({ type: 'varchar', length: 64 })
  token!: string;

  @Column({ type: 'jsonb', default: () => "'{}'", select: false })
  credentials!: ChannelCredentials;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  /** The chatbot asks its questions before an operator joins (25.03). */
  @Column({ name: 'is_bot_enabled', type: 'boolean', default: false })
  isBotEnabled!: boolean;

  @Column({ type: 'varchar', length: 300, nullable: true })
  greeting!: string | null;

  @Column({ name: 'bot_questions', type: 'jsonb', default: () => "'[]'" })
  botQuestions!: BotQuestion[];

  @Column({
    name: 'handoff_text',
    type: 'varchar',
    length: 300,
    nullable: true,
  })
  handoffText!: string | null;

  /** Operators who take new conversations in turn; empty = shared queue. */
  @Column({
    name: 'member_ids',
    type: 'uuid',
    array: true,
    default: () => "'{}'",
  })
  memberIds!: string[];

  @Column({ name: 'next_member_index', type: 'int', default: 0 })
  nextMemberIndex!: number;
}
