import { randomBytes } from 'node:crypto';

import {
  APPOINTMENT_BOOKING_PORT,
  AppointmentBookingPort,
} from '@modules/appointment/use-case/port';
import { FreeSlot, freeSlots } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  LEAD_MANAGEMENT_PORT,
  LeadManagementPort,
} from '@modules/lead/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  DRAFT_TOKEN_BYTES,
  DRAFT_TOKEN_PATTERN,
  LEAD_FORM_MESSAGES as M,
  MS_IN_DAY,
} from '../../domain/constant';
import { LeadForm, LeadFormDraft } from '../../domain/entity';
import {
  LEAD_FORM_DRAFT_STORE_PORT,
  LeadFormBooking,
  LeadFormDraftStorePort,
} from '../../domain/interface';
import { fieldValue } from '../../domain/util';
import {
  LeadFormBookedResponseDto,
  LeadFormDraftResponseDto,
  LeadFormSlotResponseDto,
  LeadFormStepRequestDto,
  SubmitLeadFormRequestDto,
} from '../dto';

import { LeadFormSubmitService } from './lead-form-submit.service';

const newDraftToken = (): string =>
  randomBytes(DRAFT_TOKEN_BYTES).toString('base64url');

/**
 * Multi-step forms with the lead saved after the first step (25.04), and a
 * sales meeting the visitor books from the staff's free time (25.05).
 */
@Injectable()
export class LeadFormStepService {
  constructor(
    private readonly submit: LeadFormSubmitService,
    @Inject(LEAD_FORM_DRAFT_STORE_PORT)
    private readonly store: LeadFormDraftStorePort,
    @Inject(LEAD_MANAGEMENT_PORT) private readonly leads: LeadManagementPort,
    @Inject(APPOINTMENT_BOOKING_PORT)
    private readonly appointments: AppointmentBookingPort,
    private readonly context: RequestContextService
  ) {}

  /** Step one: name and phone become a lead at once. */
  async start(
    token: string,
    input: SubmitLeadFormRequestDto,
    address: string
  ): Promise<LeadFormDraftResponseDto> {
    const form = await this.submit.open(token);
    return this.context.runAsTenantSystem(form.tenantId, async () => {
      const leadId = await this.submit.accept(form, input, address, true);
      const draftToken = newDraftToken();
      // A bot gets a token that leads nowhere, so it learns nothing.
      if (leadId) {
        await this.store.of(LeadFormDraft).create({
          formId: form.id,
          token: draftToken,
          leadId,
          data: { name: input.name.trim(), phone: input.phone },
          appointmentId: null,
          completedAt: null,
        });
      }
      return { draftToken, message: M.STEP_SAVED };
    });
  }

  /** A later step: need and city go onto the lead. */
  async step(
    token: string,
    draftToken: string,
    input: LeadFormStepRequestDto
  ): Promise<string> {
    return this.inDraft(token, draftToken, async (form, draft) => {
      const details = {
        need: fieldValue(form.fields.need, input.need),
        city: fieldValue(form.fields.city, input.city),
      };
      await this.leads.fillDetails(draft.leadId, details);
      draft.data = { ...draft.data, ...details };
      if (!form.booking) draft.completedAt = new Date();
      await this.store.of(LeadFormDraft).save(draft);
      return form.booking ? M.STEP_SAVED : this.submit.thanks(form);
    });
  }

  async slots(token: string): Promise<LeadFormSlotResponseDto[]> {
    const form = await this.submit.open(token);
    return this.context.runAsTenantSystem(form.tenantId, async () => {
      const booking = this.bookingOf(form);
      return (await this.openSlots(booking)).map(slot => ({
        startsAt: slot.startsAt.toISOString(),
        endsAt: slot.endsAt.toISOString(),
      }));
    });
  }

  async book(
    token: string,
    draftToken: string,
    startsAt: string
  ): Promise<LeadFormBookedResponseDto> {
    return this.inDraft(token, draftToken, async (form, draft) => {
      const booking = this.bookingOf(form);
      const wanted = new Date(startsAt).getTime();
      const slot = (await this.openSlots(booking)).find(
        item => item.startsAt.getTime() === wanted
      );
      if (!slot) throw AppException.conflict(M.SLOT_TAKEN);
      const lead = await this.leads.findSnapshot(draft.leadId);
      if (!lead) throw AppException.notFound(M.DRAFT_NOT_FOUND);
      const booked = await this.appointments.book({
        title: `${booking.title} · ${draft.data.name}`,
        startsAt: slot.startsAt,
        endsAt: slot.endsAt,
        providerUserId: slot.userIds[0],
        contactId: lead.contactId,
        note: M.MEETING_NOTE,
      });
      draft.appointmentId = booked.id;
      draft.completedAt = new Date();
      await this.store.of(LeadFormDraft).save(draft);
      return {
        message: M.BOOKED,
        startsAt: booked.startsAt,
        endsAt: booked.endsAt,
      };
    });
  }

  private bookingOf(form: LeadForm): LeadFormBooking {
    if (!form.booking) throw AppException.notFound(M.NO_BOOKING);
    return form.booking;
  }

  private async openSlots(booking: LeadFormBooking): Promise<FreeSlot[]> {
    const now = new Date();
    const until = new Date(now.getTime() + (booking.daysAhead + 1) * MS_IN_DAY);
    const busy = await this.appointments.busy(booking.userIds, now, until);
    return freeSlots(
      booking,
      busy.map(item => ({
        userId: item.providerUserId,
        startsAt: item.startsAt,
        endsAt: item.endsAt,
      })),
      now
    );
  }

  private async inDraft<T>(
    token: string,
    draftToken: string,
    work: (form: LeadForm, draft: LeadFormDraft) => Promise<T>
  ): Promise<T> {
    const form = await this.submit.open(token);
    return this.context.runAsTenantSystem(form.tenantId, async () => {
      const draft = DRAFT_TOKEN_PATTERN.test(draftToken)
        ? await this.store
            .of(LeadFormDraft)
            .findOne({ token: draftToken, formId: form.id })
        : null;
      if (!draft || draft.completedAt) {
        throw AppException.notFound(M.DRAFT_NOT_FOUND);
      }
      return work(form, draft);
    });
  }
}
