import { IdParam } from '@modules/base/core/presentation/decorator';
import {
  UnifiedGetResponse,
  UnifiedPaginatedResponse,
} from '@modules/base/response/domain/interface';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Post, Put, Query } from '@nestjs/common';

import { EDUCATION_MESSAGES as MSG } from '../../domain/constant';
import {
  caseChecklistEndpoint,
  caseEventsEndpoint,
  changeTierEndpoint,
  closeCaseEndpoint,
  createCaseEndpoint,
  getCaseEndpoint,
  listCasesEndpoint,
  renewCaseEndpoint,
  resumeCaseEndpoint,
  suspendCaseEndpoint,
  transferCaseEndpoint,
  updateCaseEndpoint,
} from '../../use-case/config';
import {
  CaseEventResponseDto,
  CaseListQueryRequestDto,
  CaseResponseDto,
  ChangeTierRequestDto,
  ChecklistRequestDto,
  CloseCaseRequestDto,
  CreateCaseRequestDto,
  RenewCaseRequestDto,
  SuspendCaseRequestDto,
  TransferCaseRequestDto,
  UpdateCaseRequestDto,
} from '../../use-case/dto';
import { ServiceCaseService } from '../../use-case/service';
import { EducationManagers, EducationStaff } from '../decorator';

import { ok, okPage } from './education-response.util';

type CaseResponse = UnifiedGetResponse<CaseResponseDto>;

@Controller('education/cases')
@EducationStaff()
export class ServiceCaseController {
  constructor(private readonly cases: ServiceCaseService) {}

  @Get()
  @ApiEndpoint(listCasesEndpoint())
  async list(
    @Query() query: CaseListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<CaseResponseDto>> {
    return okPage(await this.cases.list(query), MSG.CASES_LOADED);
  }

  @Post()
  @EducationManagers()
  @ApiEndpoint(createCaseEndpoint())
  async create(@Body() body: CreateCaseRequestDto): Promise<CaseResponse> {
    return ok(await this.cases.create(body), MSG.CASE_CREATED);
  }

  @Get(':id')
  @ApiEndpoint(getCaseEndpoint())
  async get(@IdParam() id: string): Promise<CaseResponse> {
    return ok(await this.cases.get(id), MSG.CASE_LOADED);
  }

  @Put(':id')
  @ApiEndpoint(updateCaseEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: UpdateCaseRequestDto
  ): Promise<CaseResponse> {
    return ok(await this.cases.update(id, body), MSG.CASE_UPDATED);
  }

  @Post(':id/transfer')
  @EducationManagers()
  @ApiEndpoint(transferCaseEndpoint())
  async transfer(
    @IdParam() id: string,
    @Body() body: TransferCaseRequestDto
  ): Promise<CaseResponse> {
    return ok(await this.cases.transfer(id, body), MSG.CASE_UPDATED);
  }

  @Post(':id/suspend')
  @ApiEndpoint(suspendCaseEndpoint())
  async suspend(
    @IdParam() id: string,
    @Body() body: SuspendCaseRequestDto
  ): Promise<CaseResponse> {
    return ok(await this.cases.suspend(id, body), MSG.CASE_UPDATED);
  }

  @Post(':id/resume')
  @ApiEndpoint(resumeCaseEndpoint())
  async resume(@IdParam() id: string): Promise<CaseResponse> {
    return ok(await this.cases.resume(id), MSG.CASE_UPDATED);
  }

  @Post(':id/renew')
  @EducationManagers()
  @ApiEndpoint(renewCaseEndpoint())
  async renew(
    @IdParam() id: string,
    @Body() body: RenewCaseRequestDto
  ): Promise<CaseResponse> {
    return ok(await this.cases.renew(id, body), MSG.CASE_UPDATED);
  }

  @Post(':id/tier')
  @EducationManagers()
  @ApiEndpoint(changeTierEndpoint())
  async changeTier(
    @IdParam() id: string,
    @Body() body: ChangeTierRequestDto
  ): Promise<CaseResponse> {
    return ok(await this.cases.changeTier(id, body), MSG.CASE_UPDATED);
  }

  @Post(':id/close')
  @EducationManagers()
  @ApiEndpoint(closeCaseEndpoint())
  async close(
    @IdParam() id: string,
    @Body() body: CloseCaseRequestDto
  ): Promise<CaseResponse> {
    return ok(await this.cases.close(id, body), MSG.CASE_UPDATED);
  }

  @Get(':id/events')
  @ApiEndpoint(caseEventsEndpoint())
  async events(
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<CaseEventResponseDto[]>> {
    return ok(await this.cases.events(id), MSG.EVENTS_LOADED);
  }

  @Post(':id/checklist')
  @ApiEndpoint(caseChecklistEndpoint())
  async checklist(
    @IdParam() id: string,
    @Body() body: ChecklistRequestDto
  ): Promise<UnifiedGetResponse<CaseEventResponseDto>> {
    return ok(await this.cases.checklist(id, body), MSG.CHECKLIST_SAVED);
  }
}
