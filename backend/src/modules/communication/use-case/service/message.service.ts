import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { SYSTEM_ACTOR_ID } from '@modules/base/request-context/domain/constant';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_MERGED_EVENT,
  ContactMergedEvent,
} from '@modules/contact/domain/event';
import {
  CONTACT_REFERENCE_PORT,
  ContactMessagingInfo,
  ContactReferencePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import { COMMUNICATION_MESSAGES } from '../../domain/constant';
import { MessageLog } from '../../domain/entity';
import { MessageChannel } from '../../domain/enum';
import {
  MESSAGE_LOG_REPOSITORY_TOKEN,
  MessageLogRepositoryPort,
  SMS_GATEWAY_TOKEN,
  SmsGatewayPort,
} from '../../domain/interface';
import { renderTemplate, smsStatusOf } from '../../domain/util';
import { MessageLogQueryRequestDto, MessageLogResponseDto } from '../dto';
import { MessageSenderPort, SendSmsInput, SendSmsResult } from '../port';

import { MessageTemplateService } from './message-template.service';
import { SmsQuotaService } from './sms-quota.service';

/** Sends single SMS from templates or free text and keeps the log (06.10, 06.16, 16.06). */
@Injectable()
export class MessageService implements MessageSenderPort {
  constructor(
    @Inject(MESSAGE_LOG_REPOSITORY_TOKEN)
    private readonly logs: MessageLogRepositoryPort,
    @Inject(SMS_GATEWAY_TOKEN) private readonly gateway: SmsGatewayPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    private readonly templates: MessageTemplateService,
    private readonly quota: SmsQuotaService,
    private readonly context: RequestContextService
  ) {}

  async findPage(
    query: MessageLogQueryRequestDto
  ): Promise<Page<MessageLogResponseDto>> {
    const page = await this.logs.findPage(query, query.toPageRequest());
    return {
      ...page,
      items: page.items.map(item => MessageLogResponseDto.fromEntity(item)),
    };
  }

  /** HTTP route: sends and returns the log row the panel shows. */
  async sendSmsAndDescribe(
    input: SendSmsInput
  ): Promise<MessageLogResponseDto> {
    return MessageLogResponseDto.fromEntity(await this.deliver(input));
  }

  async sendSms(input: SendSmsInput): Promise<SendSmsResult> {
    const log = await this.deliver(input);
    return { logId: log.id, status: log.status };
  }

  private async deliver(input: SendSmsInput): Promise<MessageLog> {
    const contact = await this.findContact(input.contactId);
    const phone = input.phone?.trim() || contact?.phone;
    if (!phone)
      throw AppException.badRequest(COMMUNICATION_MESSAGES.NO_RECIPIENT);
    const text = await this.composeText(input, contact);
    await this.quota.ensureRoom(1);
    const result = await this.gateway.send(phone, text);
    const actorId = this.context.getUserId();
    const log = await this.logs.create({
      channel: MessageChannel.SMS,
      recipient: phone,
      subject: null,
      body: text,
      status: smsStatusOf(result),
      providerMessageId: result.providerMessageId,
      error: result.error,
      templateId: input.templateId ?? null,
      contactId: contact?.id ?? null,
      sentByUserId: actorId === SYSTEM_ACTOR_ID ? null : actorId,
      relatedType: input.relatedType ?? null,
      relatedId: input.relatedId ?? null,
    });
    if (contact && result.isSent)
      await this.contacts.touchActivity(contact.id, new Date());
    return log;
  }

  @OnEvent(CONTACT_MERGED_EVENT, { async: true, promisify: true })
  async onContactMerged(event: ContactMergedEvent): Promise<void> {
    await this.logs.moveContact(event.sourceId, event.targetId);
  }

  private async findContact(
    contactId: string | undefined
  ): Promise<ContactMessagingInfo | null> {
    if (!contactId) return null;
    const contact = await this.contacts.findMessagingInfo(contactId);
    if (!contact)
      throw AppException.notFound(COMMUNICATION_MESSAGES.CONTACT_NOT_FOUND);
    return contact;
  }

  /** Template or free text with the contact's name and the given variables filled in. */
  async composeText(
    input: Pick<SendSmsInput, 'templateId' | 'text' | 'variables'>,
    contact: ContactMessagingInfo | null
  ): Promise<string> {
    let source = input.text?.trim() ?? '';
    if (input.templateId) {
      const template = await this.templates.getById(input.templateId);
      if (template.channel !== MessageChannel.SMS || !template.isActive) {
        throw AppException.badRequest(
          COMMUNICATION_MESSAGES.TEMPLATE_CHANNEL_MISMATCH
        );
      }
      source = template.body;
    }
    if (!source) throw AppException.badRequest(COMMUNICATION_MESSAGES.NO_BODY);
    const rendered = renderTemplate(source, {
      ...(contact ? { name: contact.name } : {}),
      ...input.variables,
    });
    if (rendered.missing.length) {
      throw AppException.badRequest(
        `${COMMUNICATION_MESSAGES.MISSING_VARIABLES}: ${rendered.missing.join(', ')}`
      );
    }
    return rendered.text;
  }
}
