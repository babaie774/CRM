import { IdParam } from '@modules/base/core/presentation/decorator';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Post } from '@nestjs/common';

import { CLINIC_MESSAGES as MSG } from '../../domain/constant';
import {
  accessLogEndpoint,
  addConsentEndpoint,
  getWalletEndpoint,
  listConsentsEndpoint,
  patientFileEndpoint,
  walletEntryEndpoint,
} from '../../use-case/config';
import {
  AccessLogResponseDto,
  AddConsentRequestDto,
  ConsentResponseDto,
  PatientFileResponseDto,
  WalletEntryRequestDto,
  WalletResponseDto,
} from '../../use-case/dto';
import {
  ClinicalRecordService,
  PatientFileService,
  WalletService,
} from '../../use-case/service';
import { ClinicManagers, ClinicStaff } from '../decorator';

import { ok, Reply } from './clinic-response.util';

@Controller('clinic/patients/:contactId')
@ClinicStaff()
export class PatientController {
  constructor(
    private readonly files: PatientFileService,
    private readonly wallet: WalletService,
    private readonly records: ClinicalRecordService
  ) {}

  @Get()
  @ApiEndpoint(patientFileEndpoint())
  async file(
    @IdParam('contactId') contactId: string
  ): Reply<PatientFileResponseDto> {
    return ok(await this.files.get(contactId), MSG.PATIENT_LOADED);
  }

  @Get('consents')
  @ApiEndpoint(listConsentsEndpoint())
  async consents(
    @IdParam('contactId') contactId: string
  ): Reply<ConsentResponseDto[]> {
    return ok(await this.files.consents(contactId), MSG.CONSENTS_LOADED);
  }

  @Post('consents')
  @ApiEndpoint(addConsentEndpoint())
  async addConsent(
    @IdParam('contactId') contactId: string,
    @Body() body: AddConsentRequestDto
  ): Reply<ConsentResponseDto> {
    return ok(await this.files.addConsent(contactId, body), MSG.CONSENT_SAVED);
  }

  @Get('wallet')
  @ApiEndpoint(getWalletEndpoint())
  async getWallet(
    @IdParam('contactId') contactId: string
  ): Reply<WalletResponseDto> {
    return ok(await this.wallet.get(contactId), MSG.WALLET_LOADED);
  }

  @Post('wallet')
  @ApiEndpoint(walletEntryEndpoint())
  async addEntry(
    @IdParam('contactId') contactId: string,
    @Body() body: WalletEntryRequestDto
  ): Reply<WalletResponseDto> {
    return ok(await this.wallet.manual(contactId, body), MSG.WALLET_SAVED);
  }

  @Get('access-log')
  @ClinicManagers()
  @ApiEndpoint(accessLogEndpoint())
  async accessLog(
    @IdParam('contactId') contactId: string
  ): Reply<AccessLogResponseDto[]> {
    return ok(await this.records.accessLog(contactId), MSG.ACCESS_LOG_LOADED);
  }
}
