import { ContactModule } from '@modules/contact';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { MessageLog, MessageTemplate } from './domain/entity';
import {
  MESSAGE_LOG_REPOSITORY_TOKEN,
  MESSAGE_QUEUE_REPOSITORY_TOKEN,
  MESSAGE_TEMPLATE_REPOSITORY_TOKEN,
  SMS_GATEWAY_TOKEN,
} from './domain/interface';
import { KavenegarSmsGateway } from './infra/gateway';
import { MessageTemplateSetupContributor } from './infra/provider';
import {
  MessageLogRepository,
  MessageQueueRepository,
  MessageTemplateRepository,
} from './infra/repository';
import {
  MessageController,
  MessageTemplateController,
} from './presentation/controller';
import { SmsQueueJob } from './presentation/job';
import { MESSAGE_SENDER_PORT, PLATFORM_SMS_PORT } from './use-case/port';
import {
  MessageBulkService,
  MessageService,
  MessageTemplateService,
  SmsQuotaService,
} from './use-case/service';

/** Message templates, single SMS sending and the message log (sections 06, 16.06). */
@Module({
  imports: [
    TypeOrmModule.forFeature([MessageTemplate, MessageLog]),
    ContactModule,
    TenantModule,
  ],
  controllers: [MessageController, MessageTemplateController],
  providers: [
    MessageTemplateSetupContributor,
    MessageService,
    MessageBulkService,
    MessageTemplateService,
    SmsQuotaService,
    SmsQueueJob,
    MessageLogRepository,
    MessageQueueRepository,
    {
      provide: MESSAGE_QUEUE_REPOSITORY_TOKEN,
      useExisting: MessageQueueRepository,
    },
    MessageTemplateRepository,
    KavenegarSmsGateway,
    {
      provide: MESSAGE_LOG_REPOSITORY_TOKEN,
      useExisting: MessageLogRepository,
    },
    {
      provide: MESSAGE_TEMPLATE_REPOSITORY_TOKEN,
      useExisting: MessageTemplateRepository,
    },
    { provide: SMS_GATEWAY_TOKEN, useExisting: KavenegarSmsGateway },
    { provide: PLATFORM_SMS_PORT, useExisting: KavenegarSmsGateway },
    { provide: MESSAGE_SENDER_PORT, useExisting: MessageService },
  ],
  exports: [MESSAGE_SENDER_PORT, PLATFORM_SMS_PORT],
})
export class CommunicationModule {}
