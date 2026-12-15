import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import {
  categoryOfLink,
  ESSENTIAL_NOTIFICATION_CATEGORIES,
  NOTIFICATION_BODY_MAX_LENGTH,
  NOTIFICATION_TITLE_MAX_LENGTH,
  NotificationCategory,
} from '../../domain/constant';
import { Notification, NotificationPreference } from '../../domain/entity';
import {
  NOTIFICATION_REPOSITORY_TOKEN,
  NOTIFICATION_STORE_PORT,
  NotificationRepositoryPort,
  NotificationStorePort,
} from '../../domain/interface';
import {
  NotificationListQueryRequestDto,
  NotificationSettingsResponseDto,
  SaveNotificationSettingsRequestDto,
} from '../dto';
import { NotifierPort, NotifyInput } from '../port';

@Injectable()
export class NotificationService implements NotifierPort {
  constructor(
    @Inject(NOTIFICATION_REPOSITORY_TOKEN)
    private readonly notifications: NotificationRepositoryPort,
    @Inject(NOTIFICATION_STORE_PORT)
    private readonly store: NotificationStorePort,
    private readonly context: RequestContextService
  ) {}

  async notify(input: NotifyInput): Promise<void> {
    const userIds = await this.withoutMuted(
      Array.from(new Set(input.userIds.filter(Boolean))),
      categoryOfLink(input.link)
    );
    if (!userIds.length) return;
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

  /** My notification kinds and which are muted (15.06). */
  async mySettings(): Promise<NotificationSettingsResponseDto> {
    const row = await this.store
      .of(NotificationPreference)
      .findOne({ userId: this.context.getUserId() });
    return {
      categories: Object.values(NotificationCategory),
      essentialCategories: [...ESSENTIAL_NOTIFICATION_CATEGORIES],
      mutedCategories: row?.mutedCategories ?? [],
    };
  }

  async saveMySettings(
    input: SaveNotificationSettingsRequestDto
  ): Promise<NotificationSettingsResponseDto> {
    const userId = this.context.getUserId();
    const muted = Array.from(new Set(input.mutedCategories)).filter(
      category => !ESSENTIAL_NOTIFICATION_CATEGORIES.includes(category)
    );
    const preferences = this.store.of(NotificationPreference);
    const row = await preferences.findOne({ userId });
    if (row) {
      row.mutedCategories = muted;
      await preferences.save(row);
    } else {
      await preferences.create({ userId, mutedCategories: muted });
    }
    return this.mySettings();
  }

  /** Drops users who muted this kind; essential kinds always go through. */
  private async withoutMuted(
    userIds: string[],
    category: NotificationCategory
  ): Promise<string[]> {
    if (!userIds.length || ESSENTIAL_NOTIFICATION_CATEGORIES.includes(category))
      return userIds;
    const muting = new Set(
      (await this.store.of(NotificationPreference).findAll({}))
        .filter(row => row.mutedCategories.includes(category))
        .map(row => row.userId)
    );
    return userIds.filter(userId => !muting.has(userId));
  }
}
