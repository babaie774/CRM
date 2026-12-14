import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { CLINIC_MESSAGES, LIST_LIMIT } from '../../domain/constant';
import { ClinicReferral } from '../../domain/entity';
import { ReferralStatus, VisitSource, VisitStatus } from '../../domain/enum';
import {
  PATIENT_PAPER_REPOSITORY_TOKEN,
  PatientPaperRepositoryPort,
} from '../../domain/interface';
import {
  AcceptReferralRequestDto,
  CreateReferralRequestDto,
  ReferralQueryRequestDto,
  ReferralResponseDto,
  VisitResponseDto,
} from '../dto';

import { ClinicAccessService } from './clinic-access.service';
import { ReceptionNoticeService } from './reception-notice.service';
import { VisitService } from './visit.service';

/** A doctor sends the patient on to another doctor or department (28.07). */
@Injectable()
export class ReferralService {
  constructor(
    @Inject(PATIENT_PAPER_REPOSITORY_TOKEN)
    private readonly papers: PatientPaperRepositoryPort,
    private readonly access: ClinicAccessService,
    private readonly flow: VisitService,
    private readonly notices: ReceptionNoticeService
  ) {}

  async create(
    visitId: string,
    body: CreateReferralRequestDto
  ): Promise<ReferralResponseDto> {
    const visit = await this.flow.inStatus(visitId, [
      VisitStatus.IN_VISIT,
      VisitStatus.CHECKOUT,
      VisitStatus.CLOSED,
    ]);
    this.flow.assertOwnVisit(visit);
    if (!body.toUserId && !body.toDepartment?.trim()) {
      throw AppException.badRequest(CLINIC_MESSAGES.REFERRAL_TARGET_REQUIRED);
    }
    if (body.toUserId) await this.access.assertDoctor(body.toUserId);
    if (body.serviceId) await this.access.activeService(body.serviceId);
    const row = await this.papers.createReferral({
      fromVisitId: visit.id,
      contactId: visit.contactId,
      fromUserId: this.access.userId(),
      toUserId: body.toUserId ?? null,
      toDepartment: body.toDepartment?.trim() || null,
      serviceId: body.serviceId ?? null,
      reason: body.reason.trim(),
    });
    if (row.toUserId) await this.notices.referral(row.toUserId, row.id);
    return this.toResponse(row);
  }

  async list(query: ReferralQueryRequestDto): Promise<ReferralResponseDto[]> {
    const rows = await this.papers.listReferrals(
      { status: query.status },
      LIST_LIMIT
    );
    const names = await this.access.names(
      rows.map(row => row.contactId),
      rows.flatMap(row => [row.fromUserId, row.toUserId])
    );
    return rows.map(row => ReferralResponseDto.fromEntity(row, names));
  }

  /** Reception checks the patient in with the new doctor as a visit of its own. */
  async accept(
    id: string,
    body: AcceptReferralRequestDto
  ): Promise<VisitResponseDto> {
    const row = await this.open(id);
    const visit = await this.flow.open({
      contactId: row.contactId,
      doctorUserId: body.doctorUserId,
      serviceId: body.serviceId,
      source: VisitSource.REFERRAL,
      referralId: row.id,
    });
    row.status = ReferralStatus.ACCEPTED;
    row.visitId = visit.id;
    await this.papers.saveReferral(row);
    return this.flow.toResponse(visit);
  }

  async cancel(id: string): Promise<ReferralResponseDto> {
    const row = await this.open(id);
    row.status = ReferralStatus.CANCELLED;
    return this.toResponse(await this.papers.saveReferral(row));
  }

  private async open(id: string): Promise<ClinicReferral> {
    const row = await this.papers.findReferral(id);
    if (!row) throw AppException.notFound(CLINIC_MESSAGES.REFERRAL_NOT_FOUND);
    if (row.status !== ReferralStatus.OPEN)
      throw AppException.badRequest(CLINIC_MESSAGES.REFERRAL_CLOSED);
    return row;
  }

  private async toResponse(row: ClinicReferral): Promise<ReferralResponseDto> {
    const names = await this.access.names(
      [row.contactId],
      [row.fromUserId, row.toUserId]
    );
    return ReferralResponseDto.fromEntity(row, names);
  }
}
