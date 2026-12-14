import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  MESSAGE_SENDER_PORT,
  MessageSenderPort,
} from '@modules/communication/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';

import { CLINIC_MESSAGES, LIST_LIMIT } from '../../domain/constant';
import { ClinicBooking, ClinicWaitlist } from '../../domain/entity';
import { WaitlistStatus } from '../../domain/enum';
import {
  BOOKING_REPOSITORY_TOKEN,
  BookingRepositoryPort,
} from '../../domain/interface';
import {
  AddWaitlistRequestDto,
  WaitlistQueryRequestDto,
  WaitlistResponseDto,
} from '../dto';

import { ClinicAccessService } from './clinic-access.service';
import { ReceptionNoticeService } from './reception-notice.service';

const SLOT_FORMAT = new Intl.DateTimeFormat('fa-IR', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Tehran',
});

/** The waiting list, and offering a freed slot to it (25.11). */
@Injectable()
export class WaitlistService {
  private readonly logger = new Logger(WaitlistService.name);

  constructor(
    @Inject(BOOKING_REPOSITORY_TOKEN)
    private readonly store: BookingRepositoryPort,
    @Inject(MESSAGE_SENDER_PORT) private readonly sms: MessageSenderPort,
    private readonly access: ClinicAccessService,
    private readonly reception: ReceptionNoticeService
  ) {}

  async list(query: WaitlistQueryRequestDto): Promise<WaitlistResponseDto[]> {
    return this.toResponses(
      await this.store.listWaitlist(query.status, LIST_LIMIT)
    );
  }

  async add(body: AddWaitlistRequestDto): Promise<WaitlistResponseDto> {
    await this.access.assertContact(body.contactId);
    if (body.doctorUserId) await this.access.assertDoctor(body.doctorUserId);
    if (body.serviceId) await this.access.activeService(body.serviceId);
    const row = await this.store.createWaitlist({
      contactId: body.contactId,
      doctorUserId: body.doctorUserId ?? null,
      serviceId: body.serviceId ?? null,
      note: body.note?.trim() || null,
    });
    return (await this.toResponses([row]))[0];
  }

  async get(id: string): Promise<ClinicWaitlist> {
    const row = await this.store.findWaitlist(id);
    if (!row) throw AppException.notFound(CLINIC_MESSAGES.WAITLIST_NOT_FOUND);
    return row;
  }

  async remove(id: string): Promise<WaitlistResponseDto> {
    const row = await this.get(id);
    row.status = WaitlistStatus.REMOVED;
    return (await this.toResponses([await this.store.saveWaitlist(row)]))[0];
  }

  async markBooked(id: string): Promise<void> {
    const row = await this.get(id);
    row.status = WaitlistStatus.BOOKED;
    await this.store.saveWaitlist(row);
  }

  /**
   * Tells the first people waiting for this doctor or service about the
   * freed slot, by SMS, and reception in the panel. First come books it.
   */
  async offerSlot(booking: ClinicBooking, count: number): Promise<number> {
    const rows = await this.store.matchWaitlist({
      doctorUserId: booking.doctorUserId,
      serviceId: booking.serviceId,
      limit: count,
    });
    const now = new Date();
    for (const row of rows) {
      row.status = WaitlistStatus.OFFERED;
      row.offeredStartsAt = booking.startsAt;
      row.offeredAt = now;
      await this.store.saveWaitlist(row);
      await this.sendOffer(row.contactId, booking.startsAt);
    }
    if (rows.length) await this.reception.slotOffered(rows.length);
    return rows.length;
  }

  private async sendOffer(contactId: string, startsAt: Date): Promise<void> {
    try {
      await this.sms.sendSms({
        contactId,
        text: CLINIC_MESSAGES.SLOT_OFFER_SMS,
        variables: { time: SLOT_FORMAT.format(startsAt) },
        relatedType: 'clinic_waitlist',
      });
    } catch (error) {
      this.logger.warn(`Slot offer SMS not sent: ${String(error)}`);
    }
  }

  private async toResponses(
    rows: ClinicWaitlist[]
  ): Promise<WaitlistResponseDto[]> {
    const names = await this.access.names(
      rows.map(row => row.contactId),
      rows.map(row => row.doctorUserId)
    );
    return rows.map(row => WaitlistResponseDto.fromEntity(row, names));
  }
}
