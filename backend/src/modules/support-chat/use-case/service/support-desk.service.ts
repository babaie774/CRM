import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  TENANT_ADMIN_PORT,
  TenantAdminPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  SUPPORT_CHAT_MESSAGES as M,
  SUPPORT_MESSAGES_LIMIT,
} from '../../domain/constant';
import { SupportThread } from '../../domain/entity';
import { SupportSide, SupportThreadStatus } from '../../domain/enum';
import {
  SUPPORT_DESK_REPOSITORY_TOKEN,
  SupportDeskRepositoryPort,
} from '../../domain/interface';
import {
  SupportDeskQueryRequestDto,
  SupportMessageResponseDto,
  SupportThreadDetailResponseDto,
  SupportThreadResponseDto,
  VendorReplyRequestDto,
} from '../dto';

/** The vendor's support desk: every business's conversations (29.07). */
@Injectable()
export class SupportDeskService {
  constructor(
    @Inject(SUPPORT_DESK_REPOSITORY_TOKEN)
    private readonly desk: SupportDeskRepositoryPort,
    @Inject(TENANT_ADMIN_PORT) private readonly tenants: TenantAdminPort,
    private readonly context: RequestContextService
  ) {}

  async findPage(
    query: SupportDeskQueryRequestDto
  ): Promise<Page<SupportThreadResponseDto>> {
    const page = await this.desk.findPage(query.status, {
      page: query.page,
      limit: query.limit,
    });
    const names = await this.tenantNames(page.items);
    return {
      ...page,
      items: page.items.map(row =>
        SupportThreadResponseDto.fromEntity(
          row,
          SupportSide.VENDOR,
          names.get(row.tenantId) ?? null
        )
      ),
    };
  }

  unread(): Promise<number> {
    return this.desk.countUnread();
  }

  async get(id: string): Promise<SupportThreadDetailResponseDto> {
    const thread = await this.find(id);
    if (thread.isUnreadByVendor) {
      thread.isUnreadByVendor = false;
      await this.desk.saveThread(thread);
    }
    return this.detail(thread);
  }

  async reply(
    id: string,
    input: VendorReplyRequestDto
  ): Promise<SupportThreadDetailResponseDto> {
    const thread = await this.find(id);
    await this.desk.addMessage({
      tenantId: thread.tenantId,
      threadId: thread.id,
      side: SupportSide.VENDOR,
      authorUserId: this.context.getUserId(),
      body: input.body.trim(),
      pagePath: null,
      appVersion: null,
    });
    thread.status = SupportThreadStatus.ANSWERED;
    thread.lastMessageAt = new Date();
    thread.isUnreadByCustomer = true;
    thread.isUnreadByVendor = false;
    return this.detail(await this.desk.saveThread(thread));
  }

  async close(id: string): Promise<SupportThreadDetailResponseDto> {
    const thread = await this.find(id);
    thread.status = SupportThreadStatus.CLOSED;
    thread.isUnreadByVendor = false;
    return this.detail(await this.desk.saveThread(thread));
  }

  private async find(id: string): Promise<SupportThread> {
    const thread = await this.desk.findThread(id);
    if (!thread) throw AppException.notFound(M.THREAD_NOT_FOUND);
    return thread;
  }

  private async tenantNames(
    threads: SupportThread[]
  ): Promise<Map<string, string>> {
    const ids = [...new Set(threads.map(row => row.tenantId))];
    const summaries = await Promise.all(
      ids.map(id => this.tenants.findSummary(id))
    );
    return new Map(
      summaries.flatMap(summary =>
        summary ? [[summary.id, summary.name]] : []
      )
    );
  }

  private async detail(
    thread: SupportThread
  ): Promise<SupportThreadDetailResponseDto> {
    const [messages, names] = await Promise.all([
      this.desk.messages(thread.id, SUPPORT_MESSAGES_LIMIT),
      this.tenantNames([thread]),
    ]);
    return {
      ...SupportThreadResponseDto.fromEntity(
        thread,
        SupportSide.VENDOR,
        names.get(thread.tenantId) ?? null
      ),
      messages: messages.map(row => SupportMessageResponseDto.fromEntity(row)),
    };
  }
}
