import { normalizePhone } from '@modules/base/core/domain/util';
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
import { LeadChannel } from '@modules/lead/domain/enum';
import {
  LEAD_MANAGEMENT_PORT,
  LeadManagementPort,
} from '@modules/lead/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';

import {
  CALL_CENTER_MESSAGES,
  LIVE_CALL_WINDOW_MS,
  MS_IN_DAY,
  MS_IN_MINUTE,
} from '../../domain/constant';
import { CallDirection, CallStatus } from '../../domain/enum';
import {
  CALL_DIALER_PORT,
  CALL_RECORD_REPOSITORY_TOKEN,
  CallDialerPort,
  CallRecordRepositoryPort,
} from '../../domain/interface';
import {
  CallLeadResponseDto,
  CallListQueryRequestDto,
  CallRecordingResponseDto,
  CallResponseDto,
  CallStatsQueryRequestDto,
  CallStatsResponseDto,
  DialRequestDto,
} from '../dto';

import { CallAccessService } from './call-access.service';
import { CallCenterSettingsService } from './call-center-settings.service';

/** Operators' side: the call list, click to call, screen pop and stats. */
@Injectable()
export class CallService {
  private readonly logger = new Logger(CallService.name);

  constructor(
    @Inject(CALL_RECORD_REPOSITORY_TOKEN)
    private readonly calls: CallRecordRepositoryPort,
    @Inject(CALL_DIALER_PORT) private readonly dialer: CallDialerPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    @Inject(LEAD_MANAGEMENT_PORT) private readonly leads: LeadManagementPort,
    private readonly settings: CallCenterSettingsService,
    private readonly access: CallAccessService,
    private readonly context: RequestContextService
  ) {}

  async list(query: CallListQueryRequestDto): Promise<Page<CallResponseDto>> {
    const page = await this.calls.findPage(
      {
        direction: query.direction,
        status: query.status,
        outcome: query.outcome,
        contactId: query.contactId,
        needsResult: query.needsResult,
        userId: this.access.ownerFilter(),
      },
      query.toPageRequest()
    );
    return { ...page, items: await this.access.toResponses(page.items) };
  }

  /** My ringing or answered calls of the last minutes, with the caller's file (06.04). */
  async live(): Promise<CallResponseDto[]> {
    const since = new Date(Date.now() - LIVE_CALL_WINDOW_MS);
    return this.access.toResponses(
      await this.calls.findLive(this.context.getUserId(), since)
    );
  }

  async findOne(id: string): Promise<CallResponseDto> {
    return this.access.toResponse(await this.access.get(id));
  }

  /** Rings my extension, then the number (06.03); refuses a number someone is on (03.10). */
  async dial(input: DialRequestDto): Promise<CallResponseDto> {
    const userId = this.context.getUserId();
    const settings = await this.settings.withSecret();
    const extension = settings.extensions.find(
      row => row.userId === userId
    )?.extension;
    if (!settings.dialerUrl) {
      throw AppException.badRequest(CALL_CENTER_MESSAGES.NO_DIALER);
    }
    if (!extension) {
      throw AppException.badRequest(CALL_CENTER_MESSAGES.NO_EXTENSION);
    }
    const number = await this.numberToDial(input);
    if (settings.collisionMinutes > 0) {
      const since = new Date(
        Date.now() - settings.collisionMinutes * MS_IN_MINUTE
      );
      const busy = await this.calls.findBusy(number, since, userId);
      if (busy) {
        const names = await this.users.findNames([busy.userId ?? '']);
        throw AppException.conflict(
          CALL_CENTER_MESSAGES.COLLISION(
            names.get(busy.userId ?? '') ?? CALL_CENTER_MESSAGES.UNKNOWN_CALLER
          )
        );
      }
    }
    const contact = input.contactId
      ? { id: input.contactId }
      : await this.contacts.findByPhone(number);
    const call = await this.calls.create({
      direction: CallDirection.OUTBOUND,
      status: CallStatus.DIALING,
      fromNumber: extension,
      toNumber: number,
      customerNumber: number,
      extension,
      userId,
      contactId: contact?.id ?? null,
      startedAt: new Date(),
    });
    try {
      await this.dialer.dial(
        { url: settings.dialerUrl, token: settings.dialerToken },
        { callId: call.id, extension, number }
      );
    } catch (error) {
      this.logger.warn(`Dial failed: ${String(error)}`);
      call.status = CallStatus.FAILED;
      call.endedAt = new Date();
      await this.calls.save(call);
      throw AppException.badRequest(CALL_CENTER_MESSAGES.DIAL_FAILED);
    }
    return this.access.toResponse(call);
  }

  /** An unknown caller becomes a lead with this number (02.05). */
  async createLead(id: string): Promise<CallLeadResponseDto> {
    const call = await this.access.get(id);
    if (call.leadId) return { leadId: call.leadId };
    const leadId = await this.leads.register(
      {
        name: CALL_CENTER_MESSAGES.UNKNOWN_CALLER,
        phone: call.customerNumber,
        contactId: call.contactId ?? undefined,
        source: LeadChannel.CALL,
      },
      LeadChannel.CALL
    );
    const lead = await this.leads.findSnapshot(leadId);
    call.leadId = leadId;
    call.contactId = call.contactId ?? lead?.contactId ?? null;
    await this.calls.save(call);
    return { leadId };
  }

  /** The recording link, for managers and the call's operator only (06.15). */
  async recording(id: string): Promise<CallRecordingResponseDto> {
    const call = await this.access.get(id);
    if (!call.recordingUrl) {
      throw AppException.notFound(CALL_CENTER_MESSAGES.NO_RECORDING);
    }
    return { url: call.recordingUrl };
  }

  async stats(
    query: CallStatsQueryRequestDto
  ): Promise<CallStatsResponseDto[]> {
    const to = new Date(new Date(query.to).getTime() + MS_IN_DAY);
    const rows = await this.calls.stats(new Date(query.from), to);
    const names = await this.users.findNames(rows.map(row => row.userId ?? ''));
    return rows.map(row =>
      CallStatsResponseDto.fromRow(
        row,
        row.userId ? (names.get(row.userId) ?? null) : null
      )
    );
  }

  private async numberToDial(input: DialRequestDto): Promise<string> {
    if (input.number) {
      const number = normalizePhone(input.number);
      if (!/^\d{3,15}$/.test(number)) {
        throw AppException.badRequest(CALL_CENTER_MESSAGES.NUMBER_INVALID);
      }
      return number;
    }
    if (!input.contactId) {
      throw AppException.badRequest(CALL_CENTER_MESSAGES.NUMBER_REQUIRED);
    }
    const contact = await this.contacts.findMessagingInfo(input.contactId);
    if (!contact) {
      throw AppException.notFound(CALL_CENTER_MESSAGES.CONTACT_NOT_FOUND);
    }
    if (!contact.phone) {
      throw AppException.badRequest(CALL_CENTER_MESSAGES.CONTACT_NO_PHONE);
    }
    return normalizePhone(contact.phone);
  }
}
