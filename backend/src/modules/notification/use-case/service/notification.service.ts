import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import {
  NOTIFICATION_BODY_MAX_LENGTH,
  NOTIFICATION_TITLE_MAX_LENGTH,
} from '../../domain/constant';
import { Notification } from '../../domain/entity';
import {
  NOTIFICATION_REPOSITORY_TOKEN,
  NotificationRepositoryPort,
} from '../../domain/interface';
import { NotificationListQueryRequestDto } from '../dto';
import { NotifierPort, NotifyInput } from '../port';

@Injectable()
export class NotificationService implements NotifierPort {
  constructor(
    @Inject(NOTIFICATION_REPOSITORY_TOKEN)
    private readonly notifications: NotificationRepositoryPort,
    private readonly context: RequestContextService
  ) {}

  async notify(input: NotifyInput): Promise<void> {
    const userIds = Array.from(new Set(input.userIds.filter(Boolean)));
    await this.notifications.createMany(
      userIds.map(userId => ({
        userId,
        title: input.title.slice(0, NOTIFICATION_TITLE_MAX_LENGTH),
        body: input.body?.slice(0, NOTIFICATION_BODY_MAX_LENGTH) ?? null,
        link: input.link ?? null,
      }))
    );
  }

  findMine(
    query: NotificationListQueryRequestDto
  ): Promise<Page<Notification>> {
    return this.notifications.findPageForUser(
      this.context.getUserId(),
      query.isUnreadOnly ?? false,
      query.toPageRequest()
    );
  }

  countMineUnread(): Promise<number> {
    return this.notifications.countUnread(this.context.getUserId());
  }

  markRead(id: string): Promise<void> {
    return this.notifications.markRead(id, this.context.getUserId());
  }

  markAllRead(): Promise<void> {
    return this.notifications.markAllRead(this.context.getUserId());
  }
}
