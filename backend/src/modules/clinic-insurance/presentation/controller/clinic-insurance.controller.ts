import { IdParam } from '@modules/base/core/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';
import {
  ClinicManagers,
  ClinicStaff,
} from '@modules/clinic/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Put,
  Query,
} from '@nestjs/common';

import { CLINIC_INSURANCE_MESSAGES as M } from '../../domain/constant';
import {
  createInsuranceCheckEndpoint,
  deletePrescriptionEndpoint,
  getInsuranceLinkEndpoint,
  listInsuranceChecksEndpoint,
  listPrescriptionsEndpoint,
  saveInsuranceLinkEndpoint,
  savePrescriptionEndpoint,
  sendPrescriptionEndpoint,
} from '../../use-case/config';
import {
  CreateInsuranceCheckRequestDto,
  InsuranceCheckQueryRequestDto,
  InsuranceCheckResponseDto,
  InsuranceLinkResponseDto,
  PrescriptionQueryRequestDto,
  PrescriptionResponseDto,
  SaveInsuranceLinkRequestDto,
  SavePrescriptionRequestDto,
  SendPrescriptionRequestDto,
} from '../../use-case/dto';
import {
  InsuranceCheckService,
  InsuranceLinkService,
  PrescriptionService,
} from '../../use-case/service';

@Controller('clinic')
@ClinicStaff()
export class ClinicInsuranceController {
  constructor(
    private readonly link: InsuranceLinkService,
    private readonly checks: InsuranceCheckService,
    private readonly prescriptions: PrescriptionService
  ) {}

  @Get('insurance/link')
  @ClinicManagers()
  @ApiEndpoint(getInsuranceLinkEndpoint())
  async getLink(): One<InsuranceLinkResponseDto> {
    return ok(await this.link.get(), M.LINK_LOADED);
  }

  @Put('insurance/link')
  @ClinicManagers()
  @ApiEndpoint(saveInsuranceLinkEndpoint())
  async saveLink(
    @Body() body: SaveInsuranceLinkRequestDto
  ): One<InsuranceLinkResponseDto> {
    return ok(await this.link.save(body), M.LINK_SAVED);
  }

  @Get('insurance/checks')
  @ApiEndpoint(listInsuranceChecksEndpoint())
  async listChecks(
    @Query() query: InsuranceCheckQueryRequestDto
  ): One<InsuranceCheckResponseDto[]> {
    return ok(await this.checks.list(query.contactId), M.CHECKS_LOADED);
  }

  @Post('insurance/checks')
  @ApiEndpoint(createInsuranceCheckEndpoint())
  async check(
    @Body() body: CreateInsuranceCheckRequestDto
  ): One<InsuranceCheckResponseDto> {
    return ok(await this.checks.create(body), M.CHECK_SAVED, true);
  }

  @Get('prescriptions')
  @ApiEndpoint(listPrescriptionsEndpoint())
  async listPrescriptions(
    @Query() query: PrescriptionQueryRequestDto
  ): One<PrescriptionResponseDto[]> {
    return ok(await this.prescriptions.list(query), M.PRESCRIPTIONS_LOADED);
  }

  @Post('prescriptions')
  @ApiEndpoint(savePrescriptionEndpoint())
  async createPrescription(
    @Body() body: SavePrescriptionRequestDto
  ): One<PrescriptionResponseDto> {
    return ok(
      await this.prescriptions.create(body),
      M.PRESCRIPTION_SAVED,
      true
    );
  }

  @Put('prescriptions/:id')
  @ApiEndpoint(savePrescriptionEndpoint())
  async updatePrescription(
    @IdParam() id: string,
    @Body() body: SavePrescriptionRequestDto
  ): One<PrescriptionResponseDto> {
    return ok(await this.prescriptions.update(id, body), M.PRESCRIPTION_SAVED);
  }

  @Delete('prescriptions/:id')
  @ApiEndpoint(deletePrescriptionEndpoint())
  async removePrescription(@IdParam() id: string): One<null> {
    await this.prescriptions.remove(id);
    return ok(null, M.PRESCRIPTION_DELETED);
  }

  @Post('prescriptions/:id/send')
  @ApiEndpoint(sendPrescriptionEndpoint())
  async sendPrescription(
    @IdParam() id: string,
    @Body() body: SendPrescriptionRequestDto
  ): One<PrescriptionResponseDto> {
    return ok(await this.prescriptions.send(id, body), M.PRESCRIPTION_SENT);
  }
}
