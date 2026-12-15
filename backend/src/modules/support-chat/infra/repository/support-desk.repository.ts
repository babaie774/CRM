import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { SupportMessage, SupportThread } from '../../domain/entity';
import { SupportThreadStatus } from '../../domain/enum';
import { SupportDeskRepositoryPort } from '../../domain/interface';

/**
 * Platform staff read every business's support conversations (29.07); the
 * vendor routes are the only callers.
 */
@Injectable()
export class SupportDeskRepository implements SupportDeskRepositoryPort {
  constructor(
    @InjectRepository(SupportThread)
    private readonly threads: Repository<SupportThread>,
    @InjectRepository(SupportMessage)
    private readonly messageRows: Repository<SupportMessage>
  ) {}

  async findPage(
    status: SupportThreadStatus | undefined,
    page: PageRequest
  ): Promise<Page<SupportThread>> {
    const [items, total] = await this.threads.findAndCount({
      where: status ? { status } : {},
      order: { isUnreadByVendor: 'DESC', lastMessageAt: 'DESC' },
      skip: (page.page - 1) * page.limit,
      take: page.limit,
    });
    return { items, total, page: page.page, limit: page.limit };
  }

  findThread(id: string): Promise<SupportThread | null> {
    return this.threads.findOne({ where: { id } });
  }

  async messages(threadId: string, limit: number): Promise<SupportMessage[]> {
    const rows = await this.messageRows.find({
      where: { threadId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
    return rows.reverse();
  }

  saveThread(thread: SupportThread): Promise<SupportThread> {
    return this.threads.save(thread);
  }

  addMessage(values: Partial<SupportMessage>): Promise<SupportMessage> {
    return this.messageRows.save(this.messageRows.create(values));
  }

  countUnread(): Promise<number> {
    return this.threads.count({ where: { isUnreadByVendor: true } });
  }
}
