import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  INVOICE_DRAFT_PORT,
  InvoiceDraftPort,
} from '@modules/invoice/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { CLINIC_MESSAGES, QUEUE_LIMIT } from '../../domain/constant';
import { ClinicVisit } from '../../domain/entity';
import { VisitStatus } from '../../domain/enum';
import {
  VISIT_REPOSITORY_TOKEN,
  VisitRepositoryPort,
} from '../../domain/interface';
import { VisitResponseDto } from '../dto';

import { ClinicAccessService } from './clinic-access.service';
import { ClinicBookingService } from './clinic-booking.service';
import { VisitService } from './visit.service';
import { WalletService } from './wallet.service';

/**
 * Reception after the doctor (28.10): bill the visit as an invoice or from
 * the wallet, book the next visit, then close it.
 */
@Injectable()
export class CheckoutService {
  constructor(
    @Inject(VISIT_REPOSITORY_TOKEN)
    private readonly visits: VisitRepositoryPort,
    @Inject(INVOICE_DRAFT_PORT) private readonly invoices: InvoiceDraftPort,
    private readonly access: ClinicAccessService,
    private readonly flow: VisitService,
    private readonly wallet: WalletService,
    private readonly bookings: ClinicBookingService
  ) {}

  async list(): Promise<VisitResponseDto[]> {
    return this.flow.toResponses(await this.visits.listCheckout(QUEUE_LIMIT));
  }

  async invoice(id: string): Promise<VisitResponseDto> {
    const row = await this.payable(id);
    if (row.invoiceId)
      throw AppException.badRequest(CLINIC_MESSAGES.INVOICE_EXISTS);
    const service = await this.access.findService(row.serviceId);
    const draft = await this.invoices.createDraftInvoice({
      contactId: row.contactId,
      notes: CLINIC_MESSAGES.INVOICE_NOTE,
      lines: [
        {
          productId: null,
          description: service?.name ?? CLINIC_MESSAGES.INVOICE_NOTE,
          quantity: 1,
          unitPrice: row.amountDue,
        },
      ],
    });
    row.invoiceId = draft.id;
    row.amountDue = 0;
    return this.settle(row);
  }

  async payFromWallet(id: string): Promise<VisitResponseDto> {
    const row = await this.payable(id);
    await this.wallet.spend({
      contactId: row.contactId,
      amount: row.amountDue,
      relatedType: 'clinic_visit',
      relatedId: row.id,
      note: CLINIC_MESSAGES.VISIT_SPEND_NOTE,
    });
    row.amountDue = 0;
    return this.settle(row);
  }

  async bookNext(id: string, startsAt: string): Promise<VisitResponseDto> {
    const row = await this.flow.inStatus(id, [VisitStatus.CHECKOUT]);
    const booking = await this.bookings.create({
      contactId: row.contactId,
      doctorUserId: row.doctorUserId,
      serviceId: row.serviceId,
      startsAt,
    });
    row.nextBookingId = booking.id;
    row.needsNextBooking = false;
    return this.settle(row);
  }

  async close(id: string): Promise<VisitResponseDto> {
    const row = await this.flow.inStatus(id, [VisitStatus.CHECKOUT]);
    row.status = VisitStatus.CLOSED;
    row.closedAt = new Date();
    return this.flow.toResponse(await this.visits.saveVisit(row));
  }

  private async payable(id: string): Promise<ClinicVisit> {
    const row = await this.flow.inStatus(id, [VisitStatus.CHECKOUT]);
    if (row.amountDue <= 0)
      throw AppException.badRequest(CLINIC_MESSAGES.NOTHING_TO_PAY);
    return row;
  }

  /** Closes the visit once nothing is left for reception. */
  private async settle(row: ClinicVisit): Promise<VisitResponseDto> {
    if (row.amountDue <= 0 && !row.needsNextBooking) {
      row.status = VisitStatus.CLOSED;
      row.closedAt = new Date();
    }
    return this.flow.toResponse(await this.visits.saveVisit(row));
  }
}
