import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { Many, ok, okPage, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SERVICE_DELIVERY_MESSAGES as M } from '../../domain/constant';
import {
  cancelJobEndpoint,
  createJobEndpoint,
  finishJobEndpoint,
  getJobEndpoint,
  listChecklistsEndpoint,
  listJobsEndpoint,
  saveChecklistEndpoint,
  updateStepEndpoint,
} from '../../use-case/config';
import {
  ChecklistResponseDto,
  CreateJobRequestDto,
  JobQueryRequestDto,
  JobResponseDto,
  SaveChecklistRequestDto,
  StepUpdateRequestDto,
} from '../../use-case/dto';
import { ChecklistService, ServiceJobService } from '../../use-case/service';

type Job = One<JobResponseDto>;

@ApiTags('Service delivery')
@Controller('service-checklists')
export class ServiceChecklistController {
  constructor(private readonly checklists: ChecklistService) {}

  @Get()
  @ApiEndpoint(listChecklistsEndpoint())
  async list(): One<ChecklistResponseDto[]> {
    return ok(await this.checklists.list(), M.CHECKLISTS_LOADED);
  }

  @Post()
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(saveChecklistEndpoint())
  async create(
    @Body() body: SaveChecklistRequestDto
  ): One<ChecklistResponseDto> {
    return ok(await this.checklists.save(null, body), M.CHECKLIST_SAVED, true);
  }

  @Put(':id')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(saveChecklistEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveChecklistRequestDto
  ): One<ChecklistResponseDto> {
    return ok(await this.checklists.save(id, body), M.CHECKLIST_SAVED);
  }
}

@ApiTags('Service delivery')
@Controller('service-jobs')
export class ServiceJobController {
  constructor(private readonly jobs: ServiceJobService) {}

  @Get()
  @ApiEndpoint(listJobsEndpoint())
  async list(@Query() query: JobQueryRequestDto): Many<JobResponseDto> {
    return okPage(await this.jobs.list(query), M.JOBS_LOADED);
  }

  @Post()
  @ApiEndpoint(createJobEndpoint())
  async create(@Body() body: CreateJobRequestDto): Job {
    return ok(await this.jobs.create(body), M.JOB_SAVED, true);
  }

  @Get(':id')
  @ApiEndpoint(getJobEndpoint())
  async get(@IdParam() id: string): Job {
    return ok(await this.jobs.get(id), M.JOB_LOADED);
  }

  @Post(':id/steps/:index')
  @ApiEndpoint(updateStepEndpoint())
  async step(
    @IdParam() id: string,
    @Param('index', ParseIntPipe) index: number,
    @Body() body: StepUpdateRequestDto
  ): Job {
    return ok(await this.jobs.updateStep(id, index, body), M.STEP_SAVED);
  }

  @Post(':id/finish')
  @ApiEndpoint(finishJobEndpoint())
  async finish(@IdParam() id: string): Job {
    return ok(await this.jobs.finish(id), M.JOB_FINISHED);
  }

  @Post(':id/cancel')
  @ApiEndpoint(cancelJobEndpoint())
  async cancel(@IdParam() id: string): Job {
    return ok(await this.jobs.cancel(id), M.JOB_CANCELLED);
  }
}
