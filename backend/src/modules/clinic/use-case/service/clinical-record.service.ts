import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { ACCESS_LOG_LIMIT, CLINIC_MESSAGES } from '../../domain/constant';
import { ClinicRecord, ClinicVisit } from '../../domain/entity';
import { VisitStatus } from '../../domain/enum';
import {
  VISIT_REPOSITORY_TOKEN,
  VisitRepositoryPort,
} from '../../domain/interface';
import { cleanFormData, invalidFormKeys } from '../../domain/util';
import {
  AccessLogResponseDto,
  ClinicRecordResponseDto,
  SaveRecordRequestDto,
} from '../dto';

import { ClinicAccessService } from './clinic-access.service';
import { ClinicSetupService } from './clinic-setup.service';
import { VisitService } from './visit.service';

const WRITABLE = [
  VisitStatus.IN_VISIT,
  VisitStatus.CHECKOUT,
  VisitStatus.CLOSED,
];

/**
 * Clinical notes (23.02, 28.06): only clinical staff read them, a
 * confidential one only its doctor, only the doctor writes, and every
 * read is logged (28.08).
 */
@Injectable()
export class ClinicalRecordService {
  constructor(
    @Inject(VISIT_REPOSITORY_TOKEN)
    private readonly visits: VisitRepositoryPort,
    private readonly access: ClinicAccessService,
    private readonly setup: ClinicSetupService,
    private readonly flow: VisitService
  ) {}

  canRead(row: ClinicRecord): boolean {
    return !row.isConfidential || row.doctorUserId === this.access.userId();
  }

  async get(visitId: string): Promise<ClinicRecordResponseDto | null> {
    await this.access.assertClinical();
    const visit = await this.flow.get(visitId);
    const row = await this.visits.findRecord(visitId);
    if (!row) return null;
    if (!this.canRead(row))
      throw AppException.forbidden(CLINIC_MESSAGES.CLINICAL_DENIED);
    await this.log(visit.contactId, 'record', visitId);
    return ClinicRecordResponseDto.fromEntity(
      row,
      await this.access.userNames([row.doctorUserId])
    );
  }

  async save(
    visitId: string,
    body: SaveRecordRequestDto
  ): Promise<ClinicRecordResponseDto> {
    await this.access.assertClinical();
    const visit = await this.flow.get(visitId);
    if (visit.doctorUserId !== this.access.userId()) {
      throw AppException.forbidden(CLINIC_MESSAGES.NOT_YOUR_VISIT);
    }
    if (!WRITABLE.includes(visit.status)) {
      throw AppException.badRequest(CLINIC_MESSAGES.VISIT_STEP_INVALID);
    }
    const formData = await this.checkedForm(visit, body);
    const current = await this.visits.findRecord(visitId);
    const settings = await this.setup.load();
    const row = await this.visits.saveRecord({
      visitId,
      contactId: visit.contactId,
      doctorUserId: visit.doctorUserId,
      findings: body.findings?.trim() || null,
      actions: body.actions?.trim() || null,
      followUp: body.followUp?.trim() || null,
      formData,
      isConfidential:
        body.isConfidential ??
        current?.isConfidential ??
        settings.isConfidentialDefault,
    });
    return ClinicRecordResponseDto.fromEntity(
      row,
      await this.access.userNames([row.doctorUserId])
    );
  }

  /** The records of a patient this user may read; logs the look. */
  async readable(contactId: string): Promise<ClinicRecordResponseDto[]> {
    const rows = (await this.visits.listRecords(contactId)).filter(row =>
      this.canRead(row)
    );
    await this.log(contactId, 'patient', null);
    const userName = await this.access.userNames(
      rows.map(row => row.doctorUserId)
    );
    return rows.map(row => ClinicRecordResponseDto.fromEntity(row, userName));
  }

  async accessLog(contactId: string): Promise<AccessLogResponseDto[]> {
    const rows = await this.visits.listAccessLog(contactId, ACCESS_LOG_LIMIT);
    const userName = await this.access.userNames(rows.map(row => row.userId));
    return rows.map(row => ({
      userName: userName(row.userId),
      target: row.target,
      targetId: row.targetId,
      at: row.createdAt,
    }));
  }

  private async checkedForm(visit: ClinicVisit, body: SaveRecordRequestDto) {
    const service = await this.access.findService(visit.serviceId);
    const fields = service?.formFields ?? [];
    const data = body.formData ?? {};
    const invalid = invalidFormKeys(fields, data);
    if (invalid.length) {
      throw AppException.badRequest(
        `${CLINIC_MESSAGES.FORM_INVALID}: ${invalid.join(', ')}`
      );
    }
    return cleanFormData(fields, data);
  }

  private log(
    contactId: string,
    target: string,
    targetId: string | null
  ): Promise<void> {
    return this.visits.addAccessLog({
      contactId,
      userId: this.access.userId(),
      target,
      targetId,
    });
  }
}
