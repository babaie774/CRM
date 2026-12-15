import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  CLINIC_STAFF_PORT,
  ClinicStaffPort,
} from '@modules/clinic/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  CLINIC_INSURANCE_MESSAGES as M,
  INSURANCE_ERROR_MAX_LENGTH,
  INSURANCE_LIST_LIMIT,
} from '../../domain/constant';
import { Prescription, PrescriptionItem } from '../../domain/entity';
import { PrescriptionStatus } from '../../domain/enum';
import {
  CLINIC_INSURANCE_STORE_PORT,
  ClinicInsuranceStorePort,
  INSURANCE_GATEWAY_PORT,
  InsuranceEndpoint,
  InsuranceGatewayPort,
} from '../../domain/interface';
import {
  PrescriptionItemRequestDto,
  PrescriptionQueryRequestDto,
  PrescriptionResponseDto,
  SavePrescriptionRequestDto,
  SendPrescriptionRequestDto,
} from '../dto';

import { InsuranceCheckService } from './insurance-check.service';
import { InsuranceLinkService } from './insurance-link.service';

const toItem = (item: PrescriptionItemRequestDto): PrescriptionItem => ({
  code: item.code?.trim() || null,
  name: item.name.trim(),
  dose: item.dose?.trim() || null,
  quantity: item.quantity,
  instructions: item.instructions?.trim() || null,
});

/**
 * Electronic prescriptions (28.14): written by the visit's doctor, then
 * registered at the insurer through the bridge, or by hand with the
 * tracking code the insurer's system gave.
 */
@Injectable()
export class PrescriptionService {
  constructor(
    @Inject(CLINIC_INSURANCE_STORE_PORT)
    private readonly store: ClinicInsuranceStorePort,
    @Inject(INSURANCE_GATEWAY_PORT)
    private readonly gateway: InsuranceGatewayPort,
    private readonly link: InsuranceLinkService,
    private readonly checks: InsuranceCheckService,
    @Inject(CLINIC_STAFF_PORT) private readonly access: ClinicStaffPort
  ) {}

  async list(
    query: PrescriptionQueryRequestDto
  ): Promise<PrescriptionResponseDto[]> {
    await this.access.assertClinical();
    if (!query.contactId && !query.visitId) return [];
    const where = {
      ...(query.contactId ? { contactId: query.contactId } : {}),
      ...(query.visitId ? { visitId: query.visitId } : {}),
    };
    const rows = await this.store
      .of(Prescription)
      .findAll(where, { createdAt: 'DESC' }, INSURANCE_LIST_LIMIT);
    return this.views(rows);
  }

  async create(
    input: SavePrescriptionRequestDto
  ): Promise<PrescriptionResponseDto> {
    await this.access.assertClinical();
    await this.access.assertDoctor(this.access.userId());
    const values = await this.values(input);
    const row = await this.store.of(Prescription).create({
      ...values,
      doctorUserId: this.access.userId(),
      status: PrescriptionStatus.DRAFT,
    });
    return (await this.views([row]))[0];
  }

  async update(
    id: string,
    input: SavePrescriptionRequestDto
  ): Promise<PrescriptionResponseDto> {
    const row = await this.editable(id);
    const values = await this.values(input);
    const saved = await this.store.of(Prescription).save(
      Object.assign(row, values, {
        status: PrescriptionStatus.DRAFT,
        error: null,
      })
    );
    return (await this.views([saved]))[0];
  }

  async remove(id: string): Promise<void> {
    await this.editable(id);
    await this.store.of(Prescription).softDelete(id);
  }

  /** Registers at the insurer; a bridge error leaves it failed, to retry. */
  async send(
    id: string,
    input: SendPrescriptionRequestDto
  ): Promise<PrescriptionResponseDto> {
    const row = await this.editable(id);
    const endpoint = await this.link.endpoint();
    if (!endpoint && !input.trackingCode) {
      throw AppException.badRequest(M.TRACKING_REQUIRED);
    }
    row.sentAt = new Date();
    if (!endpoint || input.trackingCode) {
      Object.assign(row, {
        status: PrescriptionStatus.REGISTERED,
        trackingCode: input.trackingCode?.trim() ?? null,
        isManual: true,
        error: null,
      });
    } else {
      await this.submit(row, endpoint);
    }
    const saved = await this.store.of(Prescription).save(row);
    return (await this.views([saved]))[0];
  }

  private async submit(
    row: Prescription,
    endpoint: InsuranceEndpoint
  ): Promise<void> {
    try {
      const nationalCode = await this.checks.nationalCodeOf(
        row.contactId,
        row.nationalCode ?? undefined
      );
      row.trackingCode = await this.gateway.submitPrescription(endpoint, {
        idempotencyKey: `prescription-${row.id}`,
        insurer: row.insurer,
        nationalCode,
        doctorCode: row.doctorCode,
        items: row.items,
        note: row.note,
      });
      row.status = PrescriptionStatus.REGISTERED;
      row.isManual = false;
      row.error = null;
      await this.link.noteError(null);
    } catch (caught) {
      const reason = caught instanceof Error ? caught.message : String(caught);
      row.status = PrescriptionStatus.FAILED;
      row.error = reason.slice(0, INSURANCE_ERROR_MAX_LENGTH);
      await this.link.noteError(reason);
    }
  }

  private async values(input: SavePrescriptionRequestDto) {
    await this.access.assertContact(input.contactId);
    if (input.visitId) {
      await this.checks.assertVisit(input.visitId, input.contactId);
    }
    return {
      contactId: input.contactId,
      visitId: input.visitId ?? null,
      insurer: input.insurer,
      nationalCode: input.nationalCode ?? null,
      doctorCode: input.doctorCode.trim(),
      items: input.items.map(toItem),
      note: input.note?.trim() || null,
    };
  }

  /** A draft or failed prescription of this doctor, or any for a manager. */
  private async editable(id: string): Promise<Prescription> {
    await this.access.assertClinical();
    const row = await this.store.of(Prescription).findById(id);
    if (!row) throw AppException.notFound(M.PRESCRIPTION_NOT_FOUND);
    if (row.status === PrescriptionStatus.REGISTERED) {
      throw AppException.badRequest(M.PRESCRIPTION_LOCKED);
    }
    if (row.doctorUserId !== this.access.userId() && !this.access.isManager()) {
      throw AppException.forbidden(M.PRESCRIPTION_NOT_FOUND);
    }
    return row;
  }

  private async views(
    rows: Prescription[]
  ): Promise<PrescriptionResponseDto[]> {
    const nameOf = await this.access.userNames(
      rows.map(row => row.doctorUserId)
    );
    return rows.map(row =>
      PrescriptionResponseDto.fromEntity(row, nameOf(row.doctorUserId))
    );
  }
}
