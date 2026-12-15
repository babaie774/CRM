import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  SUPPORT_CHAT_MESSAGES as M,
  SUPPORT_MESSAGES_LIMIT,
  SUPPORT_OPEN_LIMIT,
} from '../../domain/constant';
import { SupportMessage, SupportThread } from '../../domain/entity';
import { SupportSide, SupportThreadStatus } from '../../domain/enum';
import { SUPPORT_STORE_PORT, SupportStorePort } from '../../domain/interface';
import {
  OpenSupportThreadRequestDto,
  SupportMessageRequestDto,
  SupportMessageResponseDto,
  SupportThreadDetailResponseDto,
  SupportThreadResponseDto,
} from '../dto';

const OWN_THREADS_LIMIT = 50;

/** A business user's conversations with the vendor's support (29.07). */
@Injectable()
export class SupportChatService {
  constructor(
    @Inject(SUPPORT_STORE_PORT) private readonly store: SupportStorePort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly context: RequestContextService
  ) {}

  private threads() {
    return this.store.of(SupportThread);
  }

  private messages() {
    return this.store.of(SupportMessage);
  }

  async list(): Promise<SupportThreadResponseDto[]> {
    const rows = await this.threads().findAll(
      { userId: this.context.getUserId() },
      { lastMessageAt: 'DESC' },
      OWN_THREADS_LIMIT
    );
    return rows.map(row =>
      SupportThreadResponseDto.fromEntity(row, SupportSide.CUSTOMER)
    );
  }

  async unread(): Promise<number> {
    return this.threads().count({
      userId: this.context.getUserId(),
      isUnreadByCustomer: true,
    });
  }

  async open(
    input: OpenSupportThreadRequestDto
  ): Promise<SupportThreadDetailResponseDto> {
    const userId = this.context.getUserId();
    const openCount = await this.threads().count({
      userId,
      status: SupportThreadStatus.OPEN,
    });
    if (openCount >= SUPPORT_OPEN_LIMIT) {
      throw AppException.badRequest(M.TOO_MANY_OPEN);
    }
    const names = await this.users.findNames([userId]);
    const thread = await this.threads().create({
      userId,
      userName: names.get(userId) ?? null,
      subject: input.subject.trim(),
      status: SupportThreadStatus.OPEN,
      lastMessageAt: new Date(),
      isUnreadByCustomer: false,
      isUnreadByVendor: true,
    });
    await this.addMessage(thread, input);
    return this.detail(thread);
  }

  async get(id: string): Promise<SupportThreadDetailResponseDto> {
    const thread = await this.own(id);
    if (thread.isUnreadByCustomer) {
      thread.isUnreadByCustomer = false;
      await this.threads().save(thread);
    }
    return this.detail(thread);
  }

  async reply(
    id: string,
    input: SupportMessageRequestDto
  ): Promise<SupportThreadDetailResponseDto> {
    const thread = await this.own(id);
    if (thread.status === SupportThreadStatus.CLOSED) {
      throw AppException.badRequest(M.THREAD_IS_CLOSED);
    }
    await this.addMessage(thread, input);
    thread.status = SupportThreadStatus.OPEN;
    thread.lastMessageAt = new Date();
    thread.isUnreadByVendor = true;
    thread.isUnreadByCustomer = false;
    return this.detail(await this.threads().save(thread));
  }

  private async own(id: string): Promise<SupportThread> {
    const thread = await this.threads().findOne({
      id,
      userId: this.context.getUserId(),
    });
    if (!thread) throw AppException.notFound(M.THREAD_NOT_FOUND);
    return thread;
  }

  private addMessage(
    thread: SupportThread,
    input: SupportMessageRequestDto
  ): Promise<SupportMessage> {
    return this.messages().create({
      threadId: thread.id,
      side: SupportSide.CUSTOMER,
      authorUserId: this.context.getUserId(),
      body: input.body.trim(),
      pagePath: input.pagePath?.trim() || null,
      appVersion: input.appVersion?.trim() || null,
    });
  }

  private async detail(
    thread: SupportThread
  ): Promise<SupportThreadDetailResponseDto> {
    const rows = await this.messages().findAll(
      { threadId: thread.id },
      { createdAt: 'DESC' },
      SUPPORT_MESSAGES_LIMIT
    );
    return {
      ...SupportThreadResponseDto.fromEntity(thread, SupportSide.CUSTOMER),
      messages: rows
        .reverse()
        .map(row => SupportMessageResponseDto.fromEntity(row)),
    };
  }
}
