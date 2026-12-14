import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, IsNull, Repository } from 'typeorm';

import { Notification } from '../../domain/entity';
import { NotificationRepositoryPort } from '../../domain/interface';

@Injectable()
export class NotificationRepository implements NotificationRepositoryPort {
  private readonly scoped: TenantScopedRepository<Notification>;

  constructor(
    @InjectRepository(Notification)
    private readonly orm: Repository<Notification>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findPageForUser(
    userId: string,
    isUnreadOnly: boolean,
    page: PageRequest
  ): Promise<Page<Notification>> {
    const where: FindOptionsWhere<Notification> = { userId };
    if (isUnreadOnly) where.readAt = IsNull();
    return this.scoped.findPage(where, page);
  }

  countUnread(userId: string): Promise<number> {
    return this.orm.count({
      where: this.scoped.scopedWhere({ userId, readAt: IsNull() }),
    });
  }

  async createMany(rows: Partial<Notification>[]): Promise<void> {
    if (!rows.length) return;
    const tenantId = this.scoped.tenantId();
    await this.orm.insert(rows.map(row => ({ ...row, tenantId })));
  }

  async markRead(id: string, userId: string): Promise<void> {
    await this.orm.update(this.scoped.scopedWhere({ id, userId }), {
      readAt: new Date(),
    });
  }

  async markAllRead(userId: string): Promise<void> {
    await this.orm.update(
      this.scoped.scopedWhere({ userId, readAt: IsNull() }),
      { readAt: new Date() }
    );
  }
}
