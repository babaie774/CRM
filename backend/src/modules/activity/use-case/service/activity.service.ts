import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { RoleType } from '@modules/base/auth/domain/enum';
import { recordLink } from '@modules/base/core/domain/util';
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
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';

import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

import { ACTIVITY_MESSAGES } from '../../domain/constant';
import { Activity } from '../../domain/entity';
import { ACTIVITY_LOGGED_EVENT, ActivityLoggedEvent } from '../../domain/event';
import {
  ACTIVITY_REPOSITORY_TOKEN,
  ActivityRepositoryPort,
} from '../../domain/interface';
import {
  ActivityListQueryRequestDto,
  ActivityResponseDto,
  SaveActivityRequestDto,
} from '../dto';
import { ActivityLogPort, SystemActivityInput } from '../port';

const MENTION_PREVIEW_LENGTH = 140;

@Injectable()
export class ActivityService implements ActivityLogPort {
  constructor(
    @Inject(ACTIVITY_REPOSITORY_TOKEN)
    private readonly activities: ActivityRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    private readonly context: RequestContextService,
    private readonly events: EventEmitter2
  ) {}

  async findPage(
    query: ActivityListQueryRequestDto
  ): Promise<Page<ActivityResponseDto>> {
    const page = await this.activities.findPage(query, query.toPageRequest());
    const names = await this.users.findNames(
      page.items.map(item => item.ownerUserId)
    );
    return {
      ...page,
      items: page.items.map(item =>
        ActivityResponseDto.fromEntity(
          item,
          names.get(item.ownerUserId) ?? null
        )
      ),
    };
  }

  async create(input: SaveActivityRequestDto): Promise<ActivityResponseDto> {
    await this.checkTarget(input);
    const mentionedUserIds = await this.checkMentions(input.mentionedUserIds);
    const activity = await this.activities.create({
      ...this.toValues(input),
      mentionedUserIds,
      ownerUserId: this.context.getUserId(),
    });
    await this.touchContact(activity);
    await this.notifyMentioned(activity, mentionedUserIds);
    return this.toResponse(activity);
  }

  async log(input: SystemActivityInput): Promise<string> {
    const activity = await this.activities.create({
      ...input,
      mentionedUserIds: [],
    });
    await this.touchContact(activity);
    return activity.id;
  }

  async update(
    id: string,
    input: SaveActivityRequestDto
  ): Promise<ActivityResponseDto> {
    const activity = await this.getEditable(id);
    await this.checkTarget(input);
    const mentionedUserIds = await this.checkMentions(input.mentionedUserIds);
    const added = mentionedUserIds.filter(
      userId => !activity.mentionedUserIds.includes(userId)
    );
    Object.assign(activity, this.toValues(input), { mentionedUserIds });
    const saved = await this.activities.save(activity);
    await this.notifyMentioned(saved, added);
    return this.toResponse(saved);
  }

  async remove(id: string): Promise<void> {
    await this.getEditable(id);
    await this.activities.softDelete(id);
  }

  /** Only the author, or an OWNER / MANAGER, may change an entry. */
  private async getEditable(id: string): Promise<Activity> {
    const activity = await this.activities.findById(id);
    if (!activity) {
      throw AppException.notFound(ACTIVITY_MESSAGES.NOT_FOUND);
    }
    const actor = this.context.getActor();
    const isManager = TENANT_WIDE_ROLES.includes(actor.role as RoleType);
    if (!isManager && activity.ownerUserId !== actor.userId) {
      throw AppException.forbidden();
    }
    return activity;
  }

  private async checkTarget(input: SaveActivityRequestDto): Promise<void> {
    if (!input.contactId && !(input.relatedType && input.relatedId)) {
      throw AppException.badRequest(ACTIVITY_MESSAGES.TARGET_REQUIRED);
    }
    if (input.contactId && !(await this.contacts.exists(input.contactId))) {
      throw AppException.notFound(ACTIVITY_MESSAGES.CONTACT_NOT_FOUND);
    }
  }

  /** Unique, active members only; the author is never notified about their own note. */
  private async checkMentions(ids: string[] | undefined): Promise<string[]> {
    const unique = Array.from(new Set(ids ?? []));
    for (const userId of unique) {
      if (!(await this.users.isActiveMember(userId))) {
        throw AppException.badRequest(ACTIVITY_MESSAGES.MENTION_INVALID);
      }
    }
    return unique;
  }

  private async notifyMentioned(
    activity: Activity,
    userIds: string[]
  ): Promise<void> {
    const authorId = this.context.getUserId();
    const targets = userIds.filter(userId => userId !== authorId);
    if (!targets.length) return;
    await this.notifier.notify({
      userIds: targets,
      title: ACTIVITY_MESSAGES.MENTION_TITLE,
      body: activity.subject ?? activity.body?.slice(0, MENTION_PREVIEW_LENGTH),
      link: recordLink(activity) ?? undefined,
    });
  }

  private toValues(input: SaveActivityRequestDto): Partial<Activity> {
    return {
      type: input.type,
      direction: input.direction ?? null,
      subject: input.subject ?? null,
      body: input.body ?? null,
      outcome: input.outcome ?? null,
      occurredAt: input.occurredAt ? new Date(input.occurredAt) : new Date(),
      durationMinutes: input.durationMinutes ?? null,
      contactId: input.contactId ?? null,
      relatedType: input.relatedType ?? null,
      relatedId: input.relatedId ?? null,
    };
  }

  private async touchContact(activity: Activity): Promise<void> {
    if (activity.contactId) {
      await this.contacts.touchActivity(
        activity.contactId,
        activity.occurredAt
      );
    }
    const event: ActivityLoggedEvent = {
      tenantId: activity.tenantId,
      relatedType: activity.relatedType,
      relatedId: activity.relatedId,
      occurredAt: activity.occurredAt,
      contactId: activity.contactId,
      direction: activity.direction,
    };
    await this.events.emitAsync(ACTIVITY_LOGGED_EVENT, event);
  }

  private async toResponse(activity: Activity): Promise<ActivityResponseDto> {
    const names = await this.users.findNames([activity.ownerUserId]);
    return ActivityResponseDto.fromEntity(
      activity,
      names.get(activity.ownerUserId) ?? null
    );
  }
}
