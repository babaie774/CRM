import { TenantStoreRepository } from '@modules/base/repository/infra/repository';
import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';
import { LeadModule } from '@modules/lead';
import { NotificationModule } from '@modules/notification';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  Conversation,
  ConversationEvent,
  ConversationMessage,
  InboxChannel,
} from './domain/entity';
import {
  CONVERSATION_QUERY_PORT,
  INBOX_CHANNEL_PORT,
  INBOX_STORE_PORT,
  MESSENGER_GATEWAY_PORT,
} from './domain/interface';
import { MessengerHttpGateway } from './infra/gateway';
import {
  ConversationQueryRepository,
  InboxChannelRepository,
} from './infra/repository';
import {
  ConversationController,
  InboxChannelController,
  PublicInboxController,
} from './presentation/controller';
import {
  ConversationFlowService,
  ConversationService,
  InboundService,
  InboxChannelService,
} from './use-case/service';

/**
 * Shared inbox (core): website chat and messengers in one place with an
 * owner per chat, a chatbot hand-off and transfers (06.11, 06.12, 06.17,
 * 02.06, 25.02, 25.03).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      InboxChannel,
      Conversation,
      ConversationMessage,
      ConversationEvent,
    ]),
    ContactModule,
    IdentityModule,
    LeadModule,
    NotificationModule,
    TenantModule,
  ],
  controllers: [
    InboxChannelController,
    ConversationController,
    PublicInboxController,
  ],
  providers: [
    InboxChannelService,
    ConversationService,
    ConversationFlowService,
    InboundService,
    TenantStoreRepository,
    InboxChannelRepository,
    ConversationQueryRepository,
    MessengerHttpGateway,
    { provide: INBOX_STORE_PORT, useExisting: TenantStoreRepository },
    { provide: INBOX_CHANNEL_PORT, useExisting: InboxChannelRepository },
    {
      provide: CONVERSATION_QUERY_PORT,
      useExisting: ConversationQueryRepository,
    },
    { provide: MESSENGER_GATEWAY_PORT, useExisting: MessengerHttpGateway },
  ],
})
export class InboxModule {}
