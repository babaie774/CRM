import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { MessageLog, MessageTemplate } from '../entity';
import { MessageChannel } from '../enum';

export interface MessageTemplateRepositoryPort {
  findAll(channel: MessageChannel | undefined): Promise<MessageTemplate[]>;
  findById(id: string): Promise<MessageTemplate | null>;
  findByName(name: string): Promise<MessageTemplate | null>;
  create(values: Partial<MessageTemplate>): Promise<MessageTemplate>;
  save(template: MessageTemplate): Promise<MessageTemplate>;
  softDelete(id: string): Promise<void>;
}

export const MESSAGE_TEMPLATE_REPOSITORY_TOKEN = Symbol(
  'MESSAGE_TEMPLATE_REPOSITORY_TOKEN'
);

export interface MessageLogFilter {
  contactId?: string;
  relatedType?: string;
  relatedId?: string;
  channel?: MessageChannel;
}

export interface MessageLogRepositoryPort {
  findPage(
    filter: MessageLogFilter,
    page: PageRequest
  ): Promise<Page<MessageLog>>;
  create(values: Partial<MessageLog>): Promise<MessageLog>;
  moveContact(fromId: string, toId: string): Promise<void>;
}

export const MESSAGE_LOG_REPOSITORY_TOKEN = Symbol(
  'MESSAGE_LOG_REPOSITORY_TOKEN'
);

export interface SmsGatewayResult {
  /** false = no provider configured; nothing left the server. */
  isConfigured: boolean;
  isSent: boolean;
  providerMessageId: string | null;
  error: string | null;
}

/** The SMS provider behind one interface, so it can be swapped (16.06). */
export interface SmsGatewayPort {
  send(phone: string, text: string): Promise<SmsGatewayResult>;
}

export const SMS_GATEWAY_TOKEN = Symbol('SMS_GATEWAY_TOKEN');
