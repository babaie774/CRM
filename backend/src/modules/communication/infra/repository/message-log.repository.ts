import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, In, MoreThanOrEqual, Repository } from 'typeorm';

import { MessageLog } from '../../domain/entity';
import { MessageChannel, MessageStatus } from '../../domain/enum';
import {
  MessageLogFilter,
  MessageLogRepositoryPort,
} from '../../domain/interface';

@Injectable()
export class MessageLogRepository implements MessageLogRepositoryPort {
  private readonly scoped: TenantScopedRepository<MessageLog>;

  constructor(
    @InjectRepository(MessageLog) orm: Repository<MessageLog>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findPage(
    filter: MessageLogFilter,
    page: PageRequest
  ): Promise<Page<MessageLog>> {
    const where: FindOptionsWhere<MessageLog> = {};
    if (filter.contactId) where.contactId = filter.contactId;
    if (filter.relatedType) where.relatedType = filter.relatedType;
    if (filter.relatedId) where.relatedId = filter.relatedId;
    if (filter.channel) where.channel = filter.channel;
    return this.scoped.findPage(where, page);
  }

  create(values: Partial<MessageLog>): Promise<MessageLog> {
    return this.scoped.create(values);
  }

  async createMany(values: Partial<MessageLog>[]): Promise<void> {
    const tenantId = this.scoped.tenantId();
    await this.scoped.orm.insert(values.map(row => ({ ...row, tenantId })));
  }

  moveContact(fromId: string, toId: string): Promise<void> {
    return this.scoped.moveContact(fromId, toId);
  }

  countSmsSince(since: Date): Promise<number> {
    return this.scoped.orm.count({
      where: this.scoped.scopedWhere({
        channel: MessageChannel.SMS,
        status: In([
          MessageStatus.QUEUED,
          MessageStatus.SENDING,
          MessageStatus.SENT,
        ]),
        createdAt: MoreThanOrEqual(since),
      }),
    });
  }
}
