import { normalizePhone } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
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
  TASK_CREATION_PORT,
  TaskCreationPort,
} from '@modules/task/use-case/port';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  CALL_CENTER_MESSAGES,
  CALL_RELATED_TYPE,
  MS_IN_HOUR,
  WEBHOOK_TOKEN_PATTERN,
} from '../../domain/constant';
import { CallCenterSettings, CallRecord } from '../../domain/entity';
import { CallDirection, CallEventType, CallStatus } from '../../domain/enum';
import {
  CALL_CENTER_SETTINGS_REPOSITORY_TOKEN,
  CALL_RECORD_REPOSITORY_TOKEN,
  CallCenterSettingsRepositoryPort,
  CallRecordRepositoryPort,
} from '../../domain/interface';
import { customerSide, secondsBetween } from '../../domain/util';
import { CallEventRequestDto } from '../dto';

const FINISHED = new Set([CallStatus.ENDED, CallStatus.MISSED]);

/**
 * Turns phone system events into call records (06.02): ringing opens a
 * call and finds the caller's file (06.04), answered starts the talk,
 * hang-up closes it, and a missed inbound call becomes a follow-up task
 * (06.05). Repeated events are harmless.
 */
@Injectable()
export class CallEventService {
  constructor(
    @Inject(CALL_CENTER_SETTINGS_REPOSITORY_TOKEN)
    private readonly settings: CallCenterSettingsRepositoryPort,
    @Inject(CALL_RECORD_REPOSITORY_TOKEN)
    private readonly calls: CallRecordRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    @Inject(TASK_CREATION_PORT) private readonly tasks: TaskCreationPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    private readonly context: RequestContextService
  ) {}

  async handle(
    token: string,
    input: CallEventRequestDto
  ): Promise<string | null> {
    const settings = await this.findSettings(token);
    return this.context.runAsTenantSystem(settings.tenantId, async () => {
      const at = input.at ? new Date(input.at) : new Date();
      const call = await this.findCall(input);
      if (input.event === CallEventType.RINGING) {
        return (await this.ringing(settings, call, input, at)).id;
      }
      if (!call) return null;
      if (input.event === CallEventType.ANSWERED) {
        await this.answered(settings, call, input, at);
      } else if (input.event === CallEventType.HANGUP) {
        await this.hangup(settings, call, at);
      } else if (settings.isRecordingEnabled && input.recordingUrl) {
        call.recordingUrl = input.recordingUrl;
        await this.calls.save(call);
      }
      return call.id;
    });
  }

  /** Unknown token or a closed tenant look the same. */
  private async findSettings(token: string): Promise<CallCenterSettings> {
    const settings = WEBHOOK_TOKEN_PATTERN.test(token)
      ? await this.settings.findByToken(token)
      : null;
    const access = settings
      ? await this.tenants.findAccessById(settings.tenantId)
      : null;
    if (!settings || !access?.isActive) {
      throw AppException.notFound(CALL_CENTER_MESSAGES.TOKEN_INVALID);
    }
    return settings;
  }

  private async findCall(
    input: CallEventRequestDto
  ): Promise<CallRecord | null> {
    const byExternal = await this.calls.findByExternalId(input.callId);
    if (byExternal || !input.crmCallId) return byExternal;
    const dialed = await this.calls.findById(input.crmCallId);
    if (!dialed || dialed.externalId) return null;
    dialed.externalId = input.callId;
    return dialed;
  }

  private userFor(
    settings: CallCenterSettings,
    extension: string | undefined
  ): string | null {
    return (
      settings.extensions.find(row => row.extension === extension)?.userId ??
      null
    );
  }

  private async ringing(
    settings: CallCenterSettings,
    call: CallRecord | null,
    input: CallEventRequestDto,
    at: Date
  ): Promise<CallRecord> {
    if (call) {
      if (call.status === CallStatus.DIALING) call.status = CallStatus.RINGING;
      return this.calls.save(call);
    }
    const direction = input.direction ?? CallDirection.INBOUND;
    const from = normalizePhone(input.from ?? '');
    const to = normalizePhone(input.to ?? '');
    const customerNumber = customerSide(direction, from, to);
    if (!customerNumber) {
      throw AppException.badRequest(CALL_CENTER_MESSAGES.EVENT_INVALID);
    }
    const contact = await this.contacts.findByPhone(customerNumber);
    return this.calls.create({
      externalId: input.callId,
      direction,
      status: CallStatus.RINGING,
      fromNumber: from,
      toNumber: to,
      customerNumber,
      extension: input.extension ?? null,
      userId: this.userFor(settings, input.extension),
      contactId: contact?.id ?? null,
      startedAt: at,
    });
  }

  private async answered(
    settings: CallCenterSettings,
    call: CallRecord,
    input: CallEventRequestDto,
    at: Date
  ): Promise<void> {
    if (call.answeredAt || FINISHED.has(call.status)) return;
    if (input.extension) {
      call.extension = input.extension;
      call.userId = this.userFor(settings, input.extension) ?? call.userId;
    }
    call.status = CallStatus.ANSWERED;
    call.answeredAt = at;
    call.waitSeconds = secondsBetween(call.startedAt, at);
    await this.calls.save(call);
  }

  private async hangup(
    settings: CallCenterSettings,
    call: CallRecord,
    at: Date
  ): Promise<void> {
    if (FINISHED.has(call.status)) return;
    call.endedAt = at;
    if (call.answeredAt) {
      call.status = CallStatus.ENDED;
      call.talkSeconds = secondsBetween(call.answeredAt, at);
    } else {
      call.status = CallStatus.MISSED;
      call.waitSeconds = secondsBetween(call.startedAt, at);
    }
    await this.calls.save(call);
    if (
      call.status === CallStatus.MISSED &&
      call.direction === CallDirection.INBOUND
    ) {
      await this.queueMissed(settings, call);
    }
  }

  /** The operator, else the contact's owner, else a manager calls back (06.05). */
  private async queueMissed(
    settings: CallCenterSettings,
    call: CallRecord
  ): Promise<void> {
    const contact = call.contactId
      ? await this.contacts.findByPhone(call.customerNumber)
      : null;
    const assignee =
      call.userId ??
      contact?.ownerUserId ??
      (await this.users.findManagerIds())[0];
    if (!assignee) return;
    call.followUpTaskId = await this.tasks.createForSystem({
      title: CALL_CENTER_MESSAGES.MISSED_TASK_TITLE(
        contact?.name ?? call.customerNumber
      ),
      dueAt: new Date(Date.now() + settings.missedFollowUpHours * MS_IN_HOUR),
      assigneeUserId: assignee,
      contactId: call.contactId,
      relatedType: CALL_RELATED_TYPE,
      relatedId: call.id,
    });
    await this.calls.save(call);
  }
}
