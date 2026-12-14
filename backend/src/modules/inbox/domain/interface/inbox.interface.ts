import { TenantStorePort } from '@modules/base/repository/domain/interface';

import { ChannelCredentials, Conversation, InboxChannel } from '../entity';
import { ChannelKind } from '../enum';

export type InboxStorePort = TenantStorePort;

/** A message read from a messenger webhook. */
export interface InboundMessage {
  chatId: string;
  text: string;
  messageId: string | null;
  name: string | null;
  phone: string | null;
}

/** Channel reads that cross the tenant scope or need the secrets. */
export interface InboxChannelPort {
  /** Any tenant: the token is the address of a webhook or a website chat. */
  findByToken(token: string): Promise<InboxChannel | null>;
  findCredentials(channelId: string): Promise<ChannelCredentials>;
  saveCredentials(channelId: string, values: ChannelCredentials): Promise<void>;
  /** Moves the round-robin pointer under a row lock; returns the member. */
  takeNextMember(channelId: string): Promise<string | null>;
}

export interface SendResult {
  messageId: string | null;
  /** Why the messenger refused or could not be reached. */
  error: string | null;
}

/** Sends a text through a messenger's official bot API; never throws. */
export interface MessengerGatewayPort {
  send(
    kind: ChannelKind,
    credentials: ChannelCredentials,
    chatId: string,
    text: string
  ): Promise<SendResult>;
}

export const INBOX_STORE_PORT = Symbol('INBOX_STORE_PORT');
export const INBOX_CHANNEL_PORT = Symbol('INBOX_CHANNEL_PORT');
export const MESSENGER_GATEWAY_PORT = Symbol('MESSENGER_GATEWAY_PORT');

export interface ConversationFilter {
  /** mine: owned by the caller; queue: nobody owns it yet. */
  scope: 'mine' | 'queue' | 'all';
  userId: string;
  status?: string;
  channelId?: string;
  contactId?: string;
  /** Name, phone or last message text contains. */
  search?: string;
  page: number;
  limit: number;
}

export interface ConversationQueryPort {
  listPage(
    filter: ConversationFilter
  ): Promise<{ items: Conversation[]; total: number }>;
  /** Visitor messages in the last minute, for the website chat limit. */
  countRecentIn(conversationId: string, since: Date): Promise<number>;
}

export const CONVERSATION_QUERY_PORT = Symbol('CONVERSATION_QUERY_PORT');
