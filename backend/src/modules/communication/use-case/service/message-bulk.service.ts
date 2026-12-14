import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_REFERENCE_PORT,
  ContactMessagingInfo,
  ContactReferencePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';

import { COMMUNICATION_MESSAGES } from '../../domain/constant';
import { MessageLog } from '../../domain/entity';
import { MessageChannel, MessageStatus } from '../../domain/enum';
import {
  MESSAGE_LOG_REPOSITORY_TOKEN,
  MESSAGE_QUEUE_REPOSITORY_TOKEN,
  MessageLogRepositoryPort,
  MessageQueueRepositoryPort,
  SMS_GATEWAY_TOKEN,
  SmsGatewayPort,
} from '../../domain/interface';
import { smsStatusOf } from '../../domain/util';
import { BulkSmsRequestDto, BulkSmsResultResponseDto } from '../dto';

import { MessageService } from './message.service';
import { SmsQuotaService } from './sms-quota.service';

/**
 * Bulk SMS to selected contacts (15.13): the request only renders and
 * queues one log row per contact, the worker sends them in batches. The
 * message log is the history of who got what.
 */
@Injectable()
export class MessageBulkService {
  private readonly logger = new Logger(MessageBulkService.name);

  constructor(
    @Inject(MESSAGE_LOG_REPOSITORY_TOKEN)
    private readonly logs: MessageLogRepositoryPort,
    @Inject(MESSAGE_QUEUE_REPOSITORY_TOKEN)
    private readonly queue: MessageQueueRepositoryPort,
    @Inject(SMS_GATEWAY_TOKEN) private readonly gateway: SmsGatewayPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    private readonly messages: MessageService,
    private readonly quota: SmsQuotaService,
    private readonly context: RequestContextService
  ) {}

  async queueSms(input: BulkSmsRequestDto): Promise<BulkSmsResultResponseDto> {
    if (!input.templateId && !input.text?.trim()) {
      throw AppException.badRequest(COMMUNICATION_MESSAGES.NO_BODY);
    }
    const ids = Array.from(new Set(input.contactIds));
    const rows: Partial<MessageLog>[] = [];
    for (const id of ids) {
      const contact = await this.contacts.findMessagingInfo(id);
      if (!contact?.phone || contact.isDoNotContact) continue;
      rows.push(await this.toQueuedRow(input, contact));
    }
    if (rows.length) {
      await this.quota.ensureRoom(rows.length);
      await this.logs.createMany(rows);
    }
    return { queuedCount: rows.length, skippedCount: ids.length - rows.length };
  }

  /** Worker: sends one batch of queued SMS, across tenants. */
  async sendQueued(batchSize: number): Promise<number> {
    const batch = await this.queue.claimQueued(batchSize);
    for (const message of batch) {
      const result = await this.gateway.send(message.recipient, message.body);
      await this.queue.markDelivered(message.id, {
        status: smsStatusOf(result),
        providerMessageId: result.providerMessageId,
        error: result.error,
      });
    }
    if (batch.length) this.logger.log(`Sent ${batch.length} queued SMS`);
    return batch.length;
  }

  private async toQueuedRow(
    input: BulkSmsRequestDto,
    contact: ContactMessagingInfo
  ): Promise<Partial<MessageLog>> {
    const body = await this.messages.composeText(input, contact);
    return {
      channel: MessageChannel.SMS,
      recipient: contact.phone ?? '',
      subject: null,
      body,
      status: MessageStatus.QUEUED,
      providerMessageId: null,
      error: null,
      templateId: input.templateId ?? null,
      contactId: contact.id,
      sentByUserId: this.context.getUserId(),
      relatedType: null,
      relatedId: null,
    };
  }
}
