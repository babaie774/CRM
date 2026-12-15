import { ActivityDirection, ActivityType } from '@modules/activity/domain/enum';
import {
  ACTIVITY_LOG_PORT,
  ActivityLogPort,
} from '@modules/activity/use-case/port';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';
import {
  TASK_CREATION_PORT,
  TaskCreationPort,
} from '@modules/task/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  CALL_CENTER_MESSAGES,
  CALL_RELATED_TYPE,
  SECONDS_IN_MINUTE,
} from '../../domain/constant';
import { CallRecord } from '../../domain/entity';
import { CallDirection, CallOutcome, CallStatus } from '../../domain/enum';
import {
  CALL_RECORD_REPOSITORY_TOKEN,
  CallRecordRepositoryPort,
} from '../../domain/interface';
import {
  CallResponseDto,
  CallResultRequestDto,
  TransferCallRequestDto,
} from '../dto';

import { CallAccessService } from './call-access.service';

const OPEN = new Set([CallStatus.RINGING, CallStatus.DIALING]);

/**
 * After the call: standard result and note (06.07, 06.08), a required next
 * step when follow-up is needed (06.09), the history entry, and handing a
 * call to a colleague with its history (06.12).
 */
@Injectable()
export class CallResultService {
  constructor(
    @Inject(CALL_RECORD_REPOSITORY_TOKEN)
    private readonly calls: CallRecordRepositoryPort,
    @Inject(ACTIVITY_LOG_PORT) private readonly activities: ActivityLogPort,
    @Inject(TASK_CREATION_PORT) private readonly tasks: TaskCreationPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    private readonly access: CallAccessService,
    private readonly context: RequestContextService
  ) {}

  async saveResult(
    id: string,
    input: CallResultRequestDto
  ): Promise<CallResponseDto> {
    const call = await this.access.get(id);
    if (OPEN.has(call.status)) {
      throw AppException.badRequest(CALL_CENTER_MESSAGES.NOT_ENDED);
    }
    const nextAt = await this.checkNextAction(input);
    call.outcome = input.outcome;
    call.note = input.note?.trim() || null;
    call.resultAt = new Date();
    call.userId = call.userId ?? this.context.getUserId();
    call.activityId = call.activityId ?? (await this.logActivity(call));
    if (nextAt && input.nextActionUserId) {
      call.followUpTaskId = await this.tasks.createForSystem({
        title: CALL_CENTER_MESSAGES.FOLLOW_UP_TASK_TITLE(call.customerNumber),
        description: call.note,
        dueAt: nextAt,
        assigneeUserId: input.nextActionUserId,
        contactId: call.contactId,
        relatedType: CALL_RELATED_TYPE,
        relatedId: call.id,
      });
    }
    return this.access.toResponse(await this.calls.save(call));
  }

  async transfer(
    id: string,
    input: TransferCallRequestDto
  ): Promise<CallResponseDto> {
    const call = await this.access.get(id);
    if (!(await this.users.isActiveMember(input.userId))) {
      throw AppException.badRequest(CALL_CENTER_MESSAGES.USER_INVALID);
    }
    call.transferredFromUserId = call.userId;
    call.userId = input.userId;
    if (input.note?.trim()) {
      call.note = [call.note, input.note.trim()].filter(Boolean).join('\n');
    }
    const saved = await this.calls.save(call);
    await this.notifier.notify({
      userIds: [input.userId],
      title: CALL_CENTER_MESSAGES.TRANSFER_TITLE,
      body: input.note?.trim() || call.customerNumber,
      link: `/calls?id=${call.id}`,
    });
    return this.access.toResponse(saved);
  }

  private async checkNextAction(
    input: CallResultRequestDto
  ): Promise<Date | null> {
    const isNeeded = input.outcome === CallOutcome.NEEDS_FOLLOW_UP;
    if (!input.nextActionAt || !input.nextActionUserId) {
      if (isNeeded) {
        throw AppException.badRequest(
          CALL_CENTER_MESSAGES.NEXT_ACTION_REQUIRED
        );
      }
      return null;
    }
    const at = new Date(input.nextActionAt);
    if (at.getTime() <= Date.now()) {
      throw AppException.badRequest(CALL_CENTER_MESSAGES.NEXT_ACTION_PAST);
    }
    if (!(await this.users.isActiveMember(input.nextActionUserId))) {
      throw AppException.badRequest(CALL_CENTER_MESSAGES.USER_INVALID);
    }
    return at;
  }

  /** One history entry per call, owned by its operator (06.01, 06.10). */
  private logActivity(call: CallRecord): Promise<string> {
    const isInbound = call.direction === CallDirection.INBOUND;
    return this.activities.log({
      type: ActivityType.CALL,
      direction: isInbound
        ? ActivityDirection.INBOUND
        : ActivityDirection.OUTBOUND,
      subject: CALL_CENTER_MESSAGES.CALL_SUBJECT(
        isInbound ? CALL_CENTER_MESSAGES.INBOUND : CALL_CENTER_MESSAGES.OUTBOUND
      ),
      body: call.note,
      outcome: call.outcome,
      occurredAt: call.startedAt,
      durationMinutes:
        call.talkSeconds === null
          ? null
          : Math.ceil(call.talkSeconds / SECONDS_IN_MINUTE),
      contactId: call.contactId,
      relatedType: call.contactId ? null : CALL_RELATED_TYPE,
      relatedId: call.contactId ? null : call.id,
      ownerUserId: call.userId ?? this.context.getUserId(),
    });
  }
}
