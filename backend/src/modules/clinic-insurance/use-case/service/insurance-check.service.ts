import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  CLINIC_STAFF_PORT,
  ClinicStaffPort,
} from '@modules/clinic/use-case/port';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  CLINIC_INSURANCE_MESSAGES as M,
  INSURANCE_LIST_LIMIT,
  INSURANCE_TEXT_MAX_LENGTH,
  ISO_DAY_LENGTH,
  NATIONAL_CODE_PATTERN,
} from '../../domain/constant';
import { InsuranceCheck } from '../../domain/entity';
import { CoverageStatus } from '../../domain/enum';
import {
  CLINIC_INSURANCE_STORE_PORT,
  ClinicInsuranceStorePort,
  EligibilityResult,
  INSURANCE_GATEWAY_PORT,
  InsuranceGatewayPort,
} from '../../domain/interface';
import {
  CreateInsuranceCheckRequestDto,
  InsuranceCheckResponseDto,
} from '../dto';

import { InsuranceLinkService } from './insurance-link.service';

type CheckOutcome = EligibilityResult & {
  status: CoverageStatus;
  isManual: boolean;
};

/** Coverage checks at reception, through the bridge or typed by hand (28.14). */
@Injectable()
export class InsuranceCheckService {
  constructor(
    @Inject(CLINIC_INSURANCE_STORE_PORT)
    private readonly store: ClinicInsuranceStorePort,
    @Inject(INSURANCE_GATEWAY_PORT)
    private readonly gateway: InsuranceGatewayPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    private readonly link: InsuranceLinkService,
    @Inject(CLINIC_STAFF_PORT) private readonly access: ClinicStaffPort
  ) {}

  async list(contactId: string): Promise<InsuranceCheckResponseDto[]> {
    await this.access.assertContact(contactId);
    const rows = await this.store
      .of(InsuranceCheck)
      .findAll({ contactId }, { createdAt: 'DESC' }, INSURANCE_LIST_LIMIT);
    return rows.map(row => InsuranceCheckResponseDto.fromEntity(row));
  }

  async create(
    input: CreateInsuranceCheckRequestDto
  ): Promise<InsuranceCheckResponseDto> {
    await this.access.assertContact(input.contactId);
    if (input.visitId) await this.assertVisit(input.visitId, input.contactId);
    const nationalCode = await this.nationalCodeOf(
      input.contactId,
      input.nationalCode
    );
    const outcome = await this.outcome(input, nationalCode);
    const row = await this.store.of(InsuranceCheck).create({
      contactId: input.contactId,
      visitId: input.visitId ?? null,
      insurer: input.insurer,
      nationalCode,
      status: outcome.status,
      isManual: outcome.isManual,
      planName: outcome.planName,
      coverPercent: outcome.coverPercent,
      validUntil: outcome.validUntil,
      message: outcome.message,
      checkedByUserId: this.access.userId(),
    });
    return InsuranceCheckResponseDto.fromEntity(row);
  }

  /** The code given, else the contact's national id; ten digits either way. */
  async nationalCodeOf(contactId: string, given?: string): Promise<string> {
    const code =
      given ?? (await this.contacts.findBillingInfo(contactId))?.nationalId;
    if (!code || !NATIONAL_CODE_PATTERN.test(code)) {
      throw AppException.badRequest(M.NATIONAL_CODE_REQUIRED);
    }
    return code;
  }

  async assertVisit(visitId: string, contactId: string): Promise<void> {
    if ((await this.access.visitContactId(visitId)) !== contactId) {
      throw AppException.badRequest(M.VISIT_MISMATCH);
    }
  }

  private async outcome(
    input: CreateInsuranceCheckRequestDto,
    nationalCode: string
  ): Promise<CheckOutcome> {
    if (input.manual) {
      return {
        isCovered: input.manual.isCovered,
        status: input.manual.isCovered
          ? CoverageStatus.COVERED
          : CoverageStatus.NOT_COVERED,
        isManual: true,
        planName: input.manual.planName?.trim() || null,
        coverPercent: input.manual.coverPercent ?? null,
        validUntil: input.manual.validUntil?.slice(0, ISO_DAY_LENGTH) ?? null,
        message: input.manual.note?.trim() || null,
      };
    }
    const endpoint = await this.link.endpoint();
    if (!endpoint) throw AppException.badRequest(M.MANUAL_RESULT_REQUIRED);
    try {
      const result = await this.gateway.checkEligibility(endpoint, {
        insurer: input.insurer,
        nationalCode,
      });
      await this.link.noteError(null);
      return {
        ...result,
        status: result.isCovered
          ? CoverageStatus.COVERED
          : CoverageStatus.NOT_COVERED,
        isManual: false,
      };
    } catch (caught) {
      const reason = caught instanceof Error ? caught.message : String(caught);
      await this.link.noteError(reason);
      return {
        isCovered: false,
        status: CoverageStatus.FAILED,
        isManual: false,
        planName: null,
        coverPercent: null,
        validUntil: null,
        message: reason.slice(0, INSURANCE_TEXT_MAX_LENGTH),
      };
    }
  }
}
