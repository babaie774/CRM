import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { CLINIC_MESSAGES, LIST_LIMIT, MS_IN_DAY } from '../../domain/constant';
import { ClinicService } from '../../domain/entity';
import { ConsentLevel } from '../../domain/enum';
import {
  BOOKING_REPOSITORY_TOKEN,
  BookingRepositoryPort,
  PATIENT_PAPER_REPOSITORY_TOKEN,
  PatientPaperRepositoryPort,
  VISIT_REPOSITORY_TOKEN,
  VisitRepositoryPort,
} from '../../domain/interface';
import {
  AddConsentRequestDto,
  BookingResponseDto,
  ConsentResponseDto,
  PatientFileResponseDto,
  ReferralResponseDto,
} from '../dto';

import { ClinicAccessService } from './clinic-access.service';
import { ClinicalRecordService } from './clinical-record.service';
import { VisitService } from './visit.service';

const BOOKING_DAYS = 365;

/** One page for one patient (28.03) and their signed consents (28.09). */
@Injectable()
export class PatientFileService {
  constructor(
    @Inject(VISIT_REPOSITORY_TOKEN)
    private readonly visits: VisitRepositoryPort,
    @Inject(PATIENT_PAPER_REPOSITORY_TOKEN)
    private readonly papers: PatientPaperRepositoryPort,
    @Inject(BOOKING_REPOSITORY_TOKEN)
    private readonly store: BookingRepositoryPort,
    private readonly access: ClinicAccessService,
    private readonly records: ClinicalRecordService,
    private readonly flow: VisitService
  ) {}

  async get(contactId: string): Promise<PatientFileResponseDto> {
    await this.access.assertContact(contactId);
    const canSeeClinical = await this.access.canSeeClinical();
    const now = Date.now();
    const [visits, referrals, bookings, balance] = await Promise.all([
      this.visits.listByContact(contactId, LIST_LIMIT),
      this.papers.listReferrals({ contactId }, LIST_LIMIT),
      this.store.listBookings(
        {
          from: new Date(now - BOOKING_DAYS * MS_IN_DAY),
          to: new Date(now + BOOKING_DAYS * MS_IN_DAY),
          contactId,
        },
        LIST_LIMIT
      ),
      this.store.walletBalance(contactId),
    ]);
    const names = await this.access.names(
      [contactId],
      [
        ...visits.map(row => row.doctorUserId),
        ...bookings.map(row => row.doctorUserId),
        ...referrals.flatMap(row => [row.fromUserId, row.toUserId]),
      ]
    );
    return {
      contactId,
      contactName: names.contactName(contactId),
      canSeeClinical,
      visits: await this.flow.toResponses(visits),
      records: canSeeClinical ? await this.records.readable(contactId) : [],
      consents: await this.consents(contactId),
      referrals: referrals.map(row =>
        ReferralResponseDto.fromEntity(row, names)
      ),
      bookings: bookings.map(row => BookingResponseDto.fromEntity(row, names)),
      walletBalance: balance,
    };
  }

  /** Clinical-level consents only for clinical staff. */
  async consents(contactId: string): Promise<ConsentResponseDto[]> {
    await this.access.assertContact(contactId);
    const canSeeClinical = await this.access.canSeeClinical();
    const rows = (await this.papers.listConsents(contactId)).filter(
      row => canSeeClinical || row.accessLevel === ConsentLevel.GENERAL
    );
    const userName = await this.access.userNames(
      rows.map(row => row.recordedByUserId)
    );
    return rows.map(row => ConsentResponseDto.fromEntity(row, userName));
  }

  /** Keeps the exact text and version signed; a service gives both. */
  async addConsent(
    contactId: string,
    body: AddConsentRequestDto
  ): Promise<ConsentResponseDto> {
    await this.access.assertContact(contactId);
    const { service, title, text } = await this.consentSource(body);
    if (body.visitId) await this.flow.get(body.visitId);
    const row = await this.papers.addConsent({
      contactId,
      serviceId: service?.id ?? null,
      visitId: body.visitId ?? null,
      title,
      body: text,
      version: service?.consentVersion || 1,
      signedByName: body.signedByName.trim(),
      signedAt: new Date(),
      recordedByUserId: this.access.userId(),
      accessLevel: body.accessLevel,
    });
    return ConsentResponseDto.fromEntity(
      row,
      await this.access.userNames([row.recordedByUserId])
    );
  }

  /** The service's own text wins; without a service the body must carry one. */
  private async consentSource(body: AddConsentRequestDto): Promise<{
    service: ClinicService | null;
    title: string;
    text: string;
  }> {
    const service = body.serviceId
      ? await this.access.findService(body.serviceId)
      : null;
    if (body.serviceId && !service) {
      throw AppException.notFound(CLINIC_MESSAGES.SERVICE_NOT_FOUND);
    }
    const title = service?.name ?? body.title?.trim();
    const text = service?.consentText ?? body.body?.trim();
    if (!title || !text) {
      throw AppException.badRequest(CLINIC_MESSAGES.CONSENT_TEXT_REQUIRED);
    }
    return { service, title, text };
  }
}
