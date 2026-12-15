import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';
import { LeadChannel } from '@modules/lead/domain/enum';
import {
  LEAD_MANAGEMENT_PORT,
  LeadManagementPort,
} from '@modules/lead/use-case/port';
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  BOT_FIELD_LABELS,
  INBOX_MESSAGES as M,
  INBOX_PREVIEW_LENGTH,
} from '../../domain/constant';
import {
  Conversation,
  ConversationEvent,
  ConversationMessage,
  InboxChannel,
} from '../../domain/entity';
import {
  ConversationEventKind,
  ConversationStatus,
  DeliveryStatus,
  MessageDirection,
} from '../../domain/enum';
import {
  INBOX_CHANNEL_PORT,
  INBOX_STORE_PORT,
  InboxChannelPort,
  InboxStorePort,
  MESSENGER_GATEWAY_PORT,
  MessengerGatewayPort,
} from '../../domain/interface';
import { isMobile } from '../../domain/util';

const conversationLink = (id: string) => `/inbox?id=${id}`;

/** Messages, sending, events and the hand-off shared by every way in. */
@Injectable()
export class ConversationFlowService {
  constructor(
    @Inject(INBOX_STORE_PORT) private readonly store: InboxStorePort,
    @Inject(INBOX_CHANNEL_PORT) private readonly channels: InboxChannelPort,
    @Inject(MESSENGER_GATEWAY_PORT)
    private readonly gateway: MessengerGatewayPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(LEAD_MANAGEMENT_PORT) private readonly leads: LeadManagementPort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort
  ) {}

  async addMessage(
    conversation: Conversation,
    values: Partial<ConversationMessage>
  ): Promise<ConversationMessage> {
    const message = await this.store.of(ConversationMessage).create({
      conversationId: conversation.id,
      authorUserId: null,
      externalId: null,
      error: null,
      status: DeliveryStatus.RECEIVED,
      ...values,
    });
    if (message.direction !== MessageDirection.NOTE) {
      conversation.lastMessageAt = message.createdAt;
      conversation.lastPreview = message.body.slice(0, INBOX_PREVIEW_LENGTH);
      conversation.unreadCount =
        message.direction === MessageDirection.IN
          ? conversation.unreadCount + 1
          : 0;
      await this.store.of(Conversation).save(conversation);
    }
    return message;
  }

  /** Sends to the messenger (website chat just stores it) and keeps the result. */
  async deliver(input: {
    channel: InboxChannel;
    conversation: Conversation;
    text: string;
    direction: MessageDirection.OUT | MessageDirection.BOT;
    authorUserId: string | null;
  }): Promise<ConversationMessage> {
    const { channel, conversation, text, direction, authorUserId } = input;
    const credentials = await this.channels.findCredentials(channel.id);
    const sent = await this.gateway.send(
      channel.kind,
      credentials,
      conversation.externalId,
      text
    );
    return this.addMessage(conversation, {
      direction,
      body: text,
      authorUserId,
      externalId: sent.messageId,
      status: sent.error ? DeliveryStatus.FAILED : DeliveryStatus.SENT,
      error: sent.error,
    });
  }

  event(
    conversation: Conversation,
    kind: ConversationEventKind,
    values: Partial<ConversationEvent> = {}
  ): Promise<ConversationEvent> {
    return this.store.of(ConversationEvent).create({
      conversationId: conversation.id,
      kind,
      actorUserId: null,
      fromUserId: null,
      toUserId: null,
      note: null,
      ...values,
    });
  }

  /**
   * The chatbot is done or there is none (25.03): find the contact by
   * phone or make a lead, give the chat to the next operator in turn and
   * leave the bot answers as a note for them.
   */
  async handoff(
    channel: InboxChannel,
    conversation: Conversation
  ): Promise<void> {
    const answers = conversation.botAnswers;
    const phone = answers.phone ?? conversation.visitorPhone;
    const name = answers.name ?? conversation.visitorName;
    if (name) conversation.visitorName = name;
    if (isMobile(phone)) conversation.visitorPhone = phone;
    await this.linkPerson(conversation, answers.need ?? null);
    conversation.status = ConversationStatus.OPEN;
    conversation.ownerUserId = await this.channels.takeNextMember(channel.id);
    await this.store.of(Conversation).save(conversation);
    if (conversation.leadId && conversation.ownerUserId) {
      await this.leads.assignBySystem(
        conversation.leadId,
        conversation.ownerUserId,
        channel.name
      );
    }
    const summary = Object.entries(answers)
      .map(
        ([key, value]) =>
          `${BOT_FIELD_LABELS[key as keyof typeof BOT_FIELD_LABELS] ?? key}: ${value}`
      )
      .join('\n');
    if (summary) {
      await this.addMessage(conversation, {
        direction: MessageDirection.NOTE,
        body: `${M.BOT_SUMMARY_TITLE}\n${summary}`,
      });
    }
    await this.event(conversation, ConversationEventKind.HANDOFF, {
      toUserId: conversation.ownerUserId,
    });
    const userIds = conversation.ownerUserId
      ? [conversation.ownerUserId]
      : await this.users.findManagerIds();
    await this.notifier.notify({
      userIds,
      title: M.NOTIFY_NEW,
      body: `${channel.name}: ${conversation.visitorName ?? conversation.externalId}`,
      link: conversationLink(conversation.id),
    });
  }

  notifyTransfer(conversation: Conversation, userId: string): Promise<void> {
    return this.notifier.notify({
      userIds: [userId],
      title: M.NOTIFY_TRANSFER,
      body: conversation.visitorName ?? conversation.externalId,
      link: conversationLink(conversation.id),
    });
  }

  /** A known phone links the contact; an unknown one becomes a lead (02.06). */
  private async linkPerson(
    conversation: Conversation,
    need: string | null
  ): Promise<void> {
    if (conversation.contactId || !isMobile(conversation.visitorPhone)) return;
    const match = await this.contacts.findByPhone(conversation.visitorPhone);
    if (match) {
      conversation.contactId = match.id;
      return;
    }
    const leadId = await this.leads.register(
      {
        name: conversation.visitorName ?? conversation.visitorPhone,
        phone: conversation.visitorPhone,
        source: M.LEAD_SOURCE,
        need: need ?? undefined,
      },
      LeadChannel.CHAT
    );
    const lead = await this.leads.findSnapshot(leadId);
    conversation.leadId = leadId;
    conversation.contactId = lead?.contactId ?? null;
  }
}
