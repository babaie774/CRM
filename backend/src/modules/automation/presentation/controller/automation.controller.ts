import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import {
  UnifiedGetResponse,
  UnifiedPaginatedResponse,
} from '@modules/base/response/domain/interface';
import {
  GetResponseFactory,
  PaginatedResponseFactory,
} from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { AUTOMATION_MESSAGES } from '../../domain/constant';
import {
  automationSummaryEndpoint,
  cancelAutomationRunEndpoint,
  getAutomationRunEndpoint,
  listAutomationRunsEndpoint,
  retryAutomationRunEndpoint,
} from '../../use-case/config';
import {
  AutomationRunQueryRequestDto,
  AutomationRunResponseDto,
  AutomationSummaryResponseDto,
} from '../../use-case/dto';
import { AutomationRunService } from '../../use-case/service';

type RunResponse = Promise<UnifiedGetResponse<AutomationRunResponseDto>>;

@ApiTags('Automation runs')
@Controller('automation/runs')
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class AutomationController {
  constructor(private readonly runs: AutomationRunService) {}

  @Get()
  @ApiEndpoint(listAutomationRunsEndpoint())
  async list(
    @Query() query: AutomationRunQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<AutomationRunResponseDto>> {
    const page = await this.runs.findPage(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: AUTOMATION_MESSAGES.RUNS_LOADED,
    });
  }

  @Get('summary')
  @ApiEndpoint(automationSummaryEndpoint())
  async summary(): Promise<UnifiedGetResponse<AutomationSummaryResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.runs.summary(),
      message: AUTOMATION_MESSAGES.SUMMARY_LOADED,
    });
  }

  @Get(':id')
  @ApiEndpoint(getAutomationRunEndpoint())
  async findOne(@IdParam() id: string): RunResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.runs.findOne(id),
      message: AUTOMATION_MESSAGES.RUN_LOADED,
    });
  }

  @Post(':id/retry')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(retryAutomationRunEndpoint())
  async retry(@IdParam() id: string): RunResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.runs.retry(id),
      message: AUTOMATION_MESSAGES.RUN_RETRIED,
    });
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(cancelAutomationRunEndpoint())
  async cancel(@IdParam() id: string): RunResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.runs.cancel(id),
      message: AUTOMATION_MESSAGES.RUN_CANCELLED,
    });
  }
}
