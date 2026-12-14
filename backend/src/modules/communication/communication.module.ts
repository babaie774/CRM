import { ContactModule } from '@modules/contact';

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
import { MESSAGE_SENDER_PORT } from './use-case/port';
import {
  MessageBulkService,
  MessageService,
  MessageTemplateService,
} from './use-case/service';

/** Message templates, single SMS sending and the message log (sections 06, 16.06). */
@Module({
  imports: [
    TypeOrmModule.forFeature([MessageTemplate, MessageLog]),
    ContactModule,
  ],
  controllers: [MessageController, MessageTemplateController],
  providers: [
    MessageService,
    MessageBulkService,
    MessageTemplateService,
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
    { provide: MESSAGE_SENDER_PORT, useExisting: MessageService },
  ],
  exports: [MESSAGE_SENDER_PORT],
})
export class CommunicationModule {}
