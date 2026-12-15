import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  CHANNEL_TOKEN_PATTERN,
  INBOX_MESSAGES as M,
  INBOX_MESSAGES_PAGE,
  ONE_MINUTE_MS,
  VISITOR_ID_PATTERN,
  VISITOR_MESSAGES_PER_MINUTE,
} from '../../domain/constant';
import {
  Conversation,
  ConversationMessage,
  InboxChannel,
} from '../../domain/entity';
import {
  ChannelKind,
  ConversationEventKind,
  ConversationStatus,
  MessageDirection,
} from '../../domain/enum';
import {
  CONVERSATION_QUERY_PORT,
  ConversationQueryPort,
  INBOX_CHANNEL_PORT,
  INBOX_STORE_PORT,
  InboundMessage,
  InboxChannelPort,
  InboxStorePort,
} from '../../domain/interface';
import { answerBot, parseInbound } from '../../domain/util';
import { VisitorChatResponseDto } from '../dto';

import { ConversationFlowService } from './conversation-flow.service';

/** Messages that come in from messengers and the website chat box. */
@Injectable()
export class InboundService {
  constructor(
    @Inject(INBOX_STORE_PORT) private readonly store: InboxStorePort,
    @Inject(INBOX_CHANNEL_PORT) private readonly channels: InboxChannelPort,
    @Inject(CONVERSATION_QUERY_PORT)
    private readonly queries: ConversationQueryPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    private readonly flow: ConversationFlowService,
    private readonly context: RequestContextService
  ) {}

  /** A messenger webhook; unknown updates are accepted and ignored. */
  async webhook(token: string, body: unknown): Promise<number> {
    const channel = await this.findChannel(token);
    const messages = parseInbound(channel.kind, body);
    return this.context.runAsTenantSystem(channel.tenantId, async () => {
      for (const message of messages) await this.receive(channel, message);
      return messages.length;
    });
  }

  /** WhatsApp's subscription check: echo the challenge when the token matches. */
  async verify(
    token: string,
    verifyToken: string,
    challenge: string
  ): Promise<string> {
    const channel = await this.findChannel(token);
    const credentials = await this.context.runAsTenantSystem(
      channel.tenantId,
      () => this.channels.findCredentials(channel.id)
    );
    if (
      channel.kind !== ChannelKind.WHATSAPP ||
      !credentials.verifyToken ||
      credentials.verifyToken !== verifyToken
    ) {
      throw AppException.forbidden();
    }
    return challenge;
  }

  async visitorSend(
    token: string,
    visitorId: string,
    text: string,
    name?: string
  ): Promise<VisitorChatResponseDto> {
    const channel = await this.findWebsite(token, visitorId);
    return this.context.runAsTenantSystem(channel.tenantId, async () => {
      const known = await this.store
        .of(Conversation)
        .findOne({ channelId: channel.id, externalId: visitorId });
      if (known) {
        const since = new Date(Date.now() - ONE_MINUTE_MS);
        const recent = await this.queries.countRecentIn(known.id, since);
        if (recent >= VISITOR_MESSAGES_PER_MINUTE) {
          throw AppException.tooManyRequests(M.TOO_MANY);
        }
      }
      await this.receive(channel, {
        chatId: visitorId,
        text,
        messageId: null,
        name: name ?? null,
        phone: null,
      });
      return this.visitorView(channel, visitorId);
    });
  }

  async visitorRead(
    token: string,
    visitorId: string
  ): Promise<VisitorChatResponseDto> {
    const channel = await this.findWebsite(token, visitorId);
    return this.context.runAsTenantSystem(channel.tenantId, () =>
      this.visitorView(channel, visitorId)
    );
  }

  private async visitorView(
    channel: InboxChannel,
    visitorId: string
  ): Promise<VisitorChatResponseDto> {
    const conversation = await this.store
      .of(Conversation)
      .findOne({ channelId: channel.id, externalId: visitorId });
    const messages = conversation
      ? await this.store
          .of(ConversationMessage)
          .findAll(
            { conversationId: conversation.id },
            { createdAt: 'ASC' },
            INBOX_MESSAGES_PAGE
          )
      : [];
    return {
      channelName: channel.name,
      greeting: channel.greeting,
      messages: messages
        .filter(message => message.direction !== MessageDirection.NOTE)
        .map(message => ({
          id: message.id,
          isMine: message.direction === MessageDirection.IN,
          body: message.body,
          createdAt: message.createdAt,
        })),
    };
  }

  private async receive(
    channel: InboxChannel,
    inbound: InboundMessage
  ): Promise<void> {
    const conversations = this.store.of(Conversation);
    let conversation = await conversations.findOne({
      channelId: channel.id,
      externalId: inbound.chatId,
    });
    if (conversation && inbound.messageId) {
      const seen = await this.store.of(ConversationMessage).count({
        conversationId: conversation.id,
        externalId: inbound.messageId,
      });
      if (seen > 0) return;
    }
    const isNew = !conversation;
    const hasBot = channel.isBotEnabled && channel.botQuestions.length > 0;
    if (!conversation) {
      conversation = await conversations.create({
        channelId: channel.id,
        externalId: inbound.chatId,
        visitorName:
          inbound.name ??
          (channel.kind === ChannelKind.WEBSITE ? M.VISITOR : null),
        visitorPhone: inbound.phone,
        status: hasBot ? ConversationStatus.BOT : ConversationStatus.OPEN,
        lastMessageAt: new Date(),
      });
      await this.flow.event(conversation, ConversationEventKind.CREATED);
    } else if (inbound.phone && !conversation.visitorPhone) {
      conversation.visitorPhone = inbound.phone;
    }
    if (conversation.status === ConversationStatus.CLOSED) {
      conversation.status = ConversationStatus.OPEN;
      await this.flow.event(conversation, ConversationEventKind.REOPENED);
    }
    await this.flow.addMessage(conversation, {
      direction: MessageDirection.IN,
      body: inbound.text,
      externalId: inbound.messageId,
    });
    if (conversation.status !== ConversationStatus.BOT) {
      if (isNew) await this.flow.handoff(channel, conversation);
      return;
    }
    await this.botTurn(channel, conversation, isNew, inbound.text);
  }

  /** The first message opens the bot; later ones answer its questions. */
  private async botTurn(
    channel: InboxChannel,
    conversation: Conversation,
    isNew: boolean,
    text: string
  ): Promise<void> {
    const questions = channel.botQuestions;
    const say = (line: string) =>
      this.flow.deliver({
        channel,
        conversation,
        text: line,
        direction: MessageDirection.BOT,
        authorUserId: null,
      });
    if (isNew) {
      await say(
        `${channel.greeting ?? M.DEFAULT_GREETING}\n${questions[0].prompt}`
      );
      return;
    }
    const turn = answerBot(
      questions,
      conversation.botStep,
      conversation.botAnswers,
      text
    );
    conversation.botStep = turn.step;
    conversation.botAnswers = turn.answers;
    await this.store.of(Conversation).save(conversation);
    if (turn.isRetry) {
      await say(M.PHONE_RETRY);
    } else if (!turn.isDone) {
      await say(questions[turn.step].prompt);
    } else {
      await say(channel.handoffText ?? M.DEFAULT_HANDOFF);
      await this.flow.handoff(channel, conversation);
    }
  }

  /** Unknown token, a paused channel or a closed tenant look the same. */
  private async findChannel(token: string): Promise<InboxChannel> {
    const channel = CHANNEL_TOKEN_PATTERN.test(token)
      ? await this.channels.findByToken(token)
      : null;
    const tenant = channel
      ? await this.tenants.findAccessById(channel.tenantId)
      : null;
    if (!channel?.isActive || !tenant?.isActive) {
      throw AppException.notFound(M.CHANNEL_INVALID);
    }
    return channel;
  }

  private async findWebsite(
    token: string,
    visitorId: string
  ): Promise<InboxChannel> {
    const channel = await this.findChannel(token);
    if (
      channel.kind !== ChannelKind.WEBSITE ||
      !VISITOR_ID_PATTERN.test(visitorId)
    ) {
      throw AppException.notFound(M.CHANNEL_INVALID);
    }
    return channel;
  }
}
