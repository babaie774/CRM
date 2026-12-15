import { IdParam } from '@modules/base/core/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
} from '@nestjs/common';

import { MARKETING_AUTOMATION_MESSAGES } from '../../domain/constant';
import {
  deleteWorkflowEndpoint,
  listWorkflowsEndpoint,
  saveWorkflowEndpoint,
  testWorkflowEndpoint,
} from '../../use-case/config';
import {
  SaveWorkflowRequestDto,
  TestWorkflowRequestDto,
  WorkflowResponseDto,
  WorkflowTestResponseDto,
} from '../../use-case/dto';
import { WorkflowService } from '../../use-case/service';
import { MarketingManagers } from '../decorator';

type WorkflowResponse = Promise<UnifiedGetResponse<WorkflowResponseDto>>;

@Controller('marketing-workflows')
@MarketingManagers()
export class MarketingWorkflowController {
  constructor(private readonly workflows: WorkflowService) {}

  @Get()
  @ApiEndpoint(listWorkflowsEndpoint())
  async list(): Promise<UnifiedGetResponse<WorkflowResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.workflows.list(),
      message: MARKETING_AUTOMATION_MESSAGES.RULES_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(saveWorkflowEndpoint())
  async create(@Body() body: SaveWorkflowRequestDto): WorkflowResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.workflows.create(body),
      message: MARKETING_AUTOMATION_MESSAGES.RULE_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @ApiEndpoint(saveWorkflowEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveWorkflowRequestDto
  ): WorkflowResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.workflows.update(id, body),
      message: MARKETING_AUTOMATION_MESSAGES.RULE_SAVED,
    });
  }

  @Delete(':id')
  @ApiEndpoint(deleteWorkflowEndpoint())
  async remove(@IdParam() id: string): Promise<UnifiedGetResponse<null>> {
    await this.workflows.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: MARKETING_AUTOMATION_MESSAGES.RULE_DELETED,
    });
  }

  @Post(':id/test')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(testWorkflowEndpoint())
  async test(
    @IdParam() id: string,
    @Body() body: TestWorkflowRequestDto
  ): Promise<UnifiedGetResponse<WorkflowTestResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.workflows.test(id, body.entityId),
      message: MARKETING_AUTOMATION_MESSAGES.RULE_TESTED,
    });
  }
}
