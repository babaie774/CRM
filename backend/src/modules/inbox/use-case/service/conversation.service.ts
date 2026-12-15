import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  INBOX_MESSAGES as M,
  INBOX_MESSAGES_PAGE,
} from '../../domain/constant';
import {
  Conversation,
  ConversationEvent,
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
  INBOX_STORE_PORT,
  InboxStorePort,
} from '../../domain/interface';
import {
  ConversationDetailResponseDto,
  ConversationItemResponseDto,
  ConversationMessageResponseDto,
  ConversationQueryRequestDto,
  SendMessageRequestDto,
  TransferRequestDto,
} from '../dto';

import { ConversationFlowService } from './conversation-flow.service';

/** The shared inbox as staff see it: answer, note, take, pass on, close (06.11, 06.12). */
@Injectable()
export class ConversationService {
  constructor(
    @Inject(INBOX_STORE_PORT) private readonly store: InboxStorePort,
    @Inject(CONVERSATION_QUERY_PORT)
    private readonly queries: ConversationQueryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly flow: ConversationFlowService,
    private readonly context: RequestContextService
  ) {}

  async list(
    query: ConversationQueryRequestDto
  ): Promise<Page<ConversationItemResponseDto>> {
    const isManager = this.isManager();
    const scope = query.scope ?? (isManager ? 'all' : 'mine');
    if (scope === 'all' && !isManager && !query.contactId) {
      throw AppException.forbidden();
    }
    const page = await this.queries.listPage({
      scope: scope === 'all' && !isManager ? 'mine' : scope,
      userId: this.context.getUserId(),
      status: query.status,
      channelId: query.channelId,
      contactId: query.contactId,
      search: query.search?.trim() || undefined,
      page: query.page,
      limit: query.limit,
    });
    return {
      items: await this.toItems(page.items),
      total: page.total,
      page: query.page,
      limit: query.limit,
    };
  }

  async get(id: string): Promise<ConversationDetailResponseDto> {
    return this.detail(await this.find(id));
  }

  private async detail(
    conversation: Conversation
  ): Promise<ConversationDetailResponseDto> {
    const { id } = conversation;
    if (
      conversation.ownerUserId === this.context.getUserId() &&
      conversation.unreadCount > 0
    ) {
      conversation.unreadCount = 0;
      await this.store.of(Conversation).save(conversation);
    }
    const [messages, events] = await Promise.all([
      this.store
        .of(ConversationMessage)
        .findAll(
          { conversationId: id },
          { createdAt: 'DESC' },
          INBOX_MESSAGES_PAGE
        ),
      this.store
        .of(ConversationEvent)
        .findAll({ conversationId: id }, { createdAt: 'ASC' }),
    ]);
    const names = await this.users.findNames([
      ...messages.flatMap(message => message.authorUserId ?? []),
      ...events.flatMap(event =>
        [event.actorUserId, event.fromUserId, event.toUserId].flatMap(
          userId => userId ?? []
        )
      ),
    ]);
    const nameOf = (userId: string | null) =>
      userId ? (names.get(userId) ?? null) : null;
    const [item] = await this.toItems([conversation]);
    return {
      ...item,
      messages: messages
        .reverse()
        .map((message): ConversationMessageResponseDto => ({
          id: message.id,
          direction: message.direction,
          body: message.body,
          authorName: nameOf(message.authorUserId),
          status: message.status,
          error: message.error,
          createdAt: message.createdAt,
        })),
      events: events.map(event => ({
        id: event.id,
        kind: event.kind,
        actorName: nameOf(event.actorUserId),
        fromName: nameOf(event.fromUserId),
        toName: nameOf(event.toUserId),
        note: event.note,
        createdAt: event.createdAt,
      })),
      canReply: this.canAct(conversation),
    };
  }

  /** A reply goes to the messenger; a note stays inside the team. */
  async send(
    id: string,
    input: SendMessageRequestDto
  ): Promise<ConversationDetailResponseDto> {
    const conversation = await this.find(id);
    const userId = this.context.getUserId();
    if (input.isNote) {
      await this.flow.addMessage(conversation, {
        direction: MessageDirection.NOTE,
        body: input.body.trim(),
        authorUserId: userId,
      });
      return this.get(id);
    }
    if (conversation.status === ConversationStatus.CLOSED) {
      throw AppException.conflict(M.CONVERSATION_CLOSED);
    }
    await this.takeIfFree(conversation);
    this.assertCanAct(conversation);
    if (conversation.status === ConversationStatus.BOT) {
      conversation.status = ConversationStatus.OPEN;
    }
    const channel = await this.channelOf(conversation);
    await this.flow.deliver({
      channel,
      conversation,
      text: input.body.trim(),
      direction: MessageDirection.OUT,
      authorUserId: userId,
    });
    return this.get(id);
  }

  async claim(id: string): Promise<ConversationDetailResponseDto> {
    const conversation = await this.find(id);
    if (conversation.ownerUserId && !this.isManager()) {
      throw AppException.forbidden(M.NOT_YOURS);
    }
    await this.assign(
      conversation,
      this.context.getUserId(),
      ConversationEventKind.ASSIGNED,
      null
    );
    return this.get(id);
  }

  async transfer(
    id: string,
    input: TransferRequestDto
  ): Promise<ConversationDetailResponseDto> {
    const conversation = await this.find(id);
    this.assertCanAct(conversation);
    if (!(await this.users.isActiveMember(input.userId))) {
      throw AppException.badRequest(M.USER_INVALID);
    }
    await this.assign(
      conversation,
      input.userId,
      ConversationEventKind.TRANSFERRED,
      input.note?.trim() || null
    );
    await this.flow.notifyTransfer(conversation, input.userId);
    return this.detail(conversation);
  }

  async setClosed(
    id: string,
    isClosed: boolean
  ): Promise<ConversationDetailResponseDto> {
    const conversation = await this.find(id);
    this.assertCanAct(conversation);
    conversation.status = isClosed
      ? ConversationStatus.CLOSED
      : ConversationStatus.OPEN;
    conversation.unreadCount = 0;
    await this.store.of(Conversation).save(conversation);
    await this.flow.event(
      conversation,
      isClosed ? ConversationEventKind.CLOSED : ConversationEventKind.REOPENED,
      { actorUserId: this.context.getUserId() }
    );
    return this.get(id);
  }

  async link(
    id: string,
    contactId: string
  ): Promise<ConversationDetailResponseDto> {
    const conversation = await this.find(id);
    this.assertCanAct(conversation);
    if (!(await this.contacts.exists(contactId))) {
      throw AppException.notFound(M.CONTACT_NOT_FOUND);
    }
    conversation.contactId = contactId;
    await this.store.of(Conversation).save(conversation);
    await this.flow.event(conversation, ConversationEventKind.LINKED, {
      actorUserId: this.context.getUserId(),
    });
    return this.get(id);
  }

  private async assign(
    conversation: Conversation,
    userId: string,
    kind: ConversationEventKind,
    note: string | null
  ): Promise<void> {
    const from = conversation.ownerUserId;
    conversation.ownerUserId = userId;
    if (conversation.status === ConversationStatus.BOT) {
      conversation.status = ConversationStatus.OPEN;
    }
    await this.store.of(Conversation).save(conversation);
    await this.flow.event(conversation, kind, {
      actorUserId: this.context.getUserId(),
      fromUserId: from,
      toUserId: userId,
      note,
    });
  }

  private async takeIfFree(conversation: Conversation): Promise<void> {
    if (!conversation.ownerUserId) {
      await this.assign(
        conversation,
        this.context.getUserId(),
        ConversationEventKind.ASSIGNED,
        null
      );
    }
  }

  /** Agents see their own chats and the unowned queue; managers see all. */
  private async find(id: string): Promise<Conversation> {
    const conversation = await this.store.of(Conversation).findById(id);
    if (
      !conversation ||
      !(
        this.isManager() ||
        !conversation.ownerUserId ||
        conversation.ownerUserId === this.context.getUserId()
      )
    ) {
      throw AppException.notFound(M.CONVERSATION_NOT_FOUND);
    }
    return conversation;
  }

  private canAct(conversation: Conversation): boolean {
    return (
      this.isManager() ||
      !conversation.ownerUserId ||
      conversation.ownerUserId === this.context.getUserId()
    );
  }

  private assertCanAct(conversation: Conversation): void {
    if (!this.canAct(conversation)) throw AppException.forbidden(M.NOT_YOURS);
  }

  private isManager(): boolean {
    return TENANT_WIDE_ROLES.includes(this.context.getActor().role);
  }

  private async channelOf(conversation: Conversation): Promise<InboxChannel> {
    const channel = await this.store
      .of(InboxChannel)
      .findById(conversation.channelId);
    if (!channel) throw AppException.notFound(M.CHANNEL_NOT_FOUND);
    return channel;
  }

  private async toItems(
    rows: Conversation[]
  ): Promise<ConversationItemResponseDto[]> {
    const channelIds = [...new Set(rows.map(row => row.channelId))];
    const channels = new Map(
      (
        await Promise.all(
          channelIds.map(channelId =>
            this.store.of(InboxChannel).findById(channelId)
          )
        )
      ).flatMap(channel => (channel ? [[channel.id, channel] as const] : []))
    );
    const [contactNames, ownerNames] = await Promise.all([
      this.contacts.findNames(rows.flatMap(row => row.contactId ?? [])),
      this.users.findNames(rows.flatMap(row => row.ownerUserId ?? [])),
    ]);
    return rows.map(row => ({
      id: row.id,
      channelId: row.channelId,
      channelName: channels.get(row.channelId)?.name ?? '',
      channelKind: channels.get(row.channelId)?.kind ?? ChannelKind.WEBSITE,
      visitorName: row.visitorName,
      visitorPhone: row.visitorPhone,
      contactId: row.contactId,
      contactName: row.contactId
        ? (contactNames.get(row.contactId) ?? null)
        : null,
      leadId: row.leadId,
      ownerUserId: row.ownerUserId,
      ownerName: row.ownerUserId
        ? (ownerNames.get(row.ownerUserId) ?? null)
        : null,
      status: row.status,
      lastMessageAt: row.lastMessageAt,
      lastPreview: row.lastPreview,
      unreadCount: row.unreadCount,
    }));
  }
}
