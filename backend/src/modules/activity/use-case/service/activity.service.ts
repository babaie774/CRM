import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { RoleType } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_MERGED_EVENT,
  ContactMergedEvent,
} from '@modules/contact/domain/event';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';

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

@Injectable()
export class ActivityService {
  constructor(
    @Inject(ACTIVITY_REPOSITORY_TOKEN)
    private readonly activities: ActivityRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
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
    const activity = await this.activities.create({
      ...this.toValues(input),
      ownerUserId: this.context.getUserId(),
    });
    await this.touchContact(activity);
    return this.toResponse(activity);
  }

  async update(
    id: string,
    input: SaveActivityRequestDto
  ): Promise<ActivityResponseDto> {
    const activity = await this.getEditable(id);
    await this.checkTarget(input);
    Object.assign(activity, this.toValues(input));
    return this.toResponse(await this.activities.save(activity));
  }

  async remove(id: string): Promise<void> {
    await this.getEditable(id);
    await this.activities.softDelete(id);
  }

  @OnEvent(CONTACT_MERGED_EVENT, { async: true, promisify: true })
  async onContactMerged(event: ContactMergedEvent): Promise<void> {
    await this.activities.moveContact(event.sourceId, event.targetId);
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
