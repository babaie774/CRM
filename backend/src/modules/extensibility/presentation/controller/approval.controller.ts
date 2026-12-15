import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { Many, ok, okPage, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Post, Put, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { EXTENSIBILITY_MESSAGES as MSG } from '../../domain/constant';
import {
  cancelApprovalEndpoint,
  createApprovalEndpoint,
  decideApprovalEndpoint,
  listApprovalsEndpoint,
  listFlowsEndpoint,
  saveFlowEndpoint,
} from '../../use-case/config';
import {
  ApprovalFlowResponseDto,
  ApprovalQueryRequestDto,
  ApprovalRequestResponseDto,
  CreateApprovalRequestDto,
  DecideApprovalRequestDto,
  SaveApprovalFlowRequestDto,
} from '../../use-case/dto';
import {
  ApprovalFlowService,
  ApprovalRequestService,
} from '../../use-case/service';

type Request = One<ApprovalRequestResponseDto>;

@ApiTags('Extensibility')
@Controller('extensibility')
export class ApprovalController {
  constructor(
    private readonly flows: ApprovalFlowService,
    private readonly requests: ApprovalRequestService
  ) {}

  @Get('approval-flows')
  @ApiEndpoint(listFlowsEndpoint())
  async flowList(): One<ApprovalFlowResponseDto[]> {
    return ok(await this.flows.list(), MSG.FLOWS_LOADED);
  }

  @Post('approval-flows')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(saveFlowEndpoint())
  async createFlow(
    @Body() body: SaveApprovalFlowRequestDto
  ): One<ApprovalFlowResponseDto> {
    return ok(await this.flows.save(null, body), MSG.FLOW_SAVED, true);
  }

  @Put('approval-flows/:id')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(saveFlowEndpoint())
  async updateFlow(
    @IdParam() id: string,
    @Body() body: SaveApprovalFlowRequestDto
  ): One<ApprovalFlowResponseDto> {
    return ok(await this.flows.save(id, body), MSG.FLOW_SAVED);
  }

  @Get('approvals')
  @ApiEndpoint(listApprovalsEndpoint())
  async list(
    @Query() query: ApprovalQueryRequestDto
  ): Many<ApprovalRequestResponseDto> {
    return okPage(
      await this.requests.findPage(query, query.toPageRequest()),
      MSG.REQUESTS_LOADED
    );
  }

  @Post('approvals')
  @ApiEndpoint(createApprovalEndpoint())
  async create(@Body() body: CreateApprovalRequestDto): Request {
    const request = await this.requests.create(body);
    const message =
      request.status === 'approved'
        ? MSG.REQUEST_AUTO_APPROVED
        : MSG.REQUEST_CREATED;
    return ok(request, message, true);
  }

  @Post('approvals/:id/decide')
  @ApiEndpoint(decideApprovalEndpoint())
  async decide(
    @IdParam() id: string,
    @Body() body: DecideApprovalRequestDto
  ): Request {
    return ok(await this.requests.decide(id, body), MSG.REQUEST_DECIDED);
  }

  @Post('approvals/:id/cancel')
  @ApiEndpoint(cancelApprovalEndpoint())
  async cancel(@IdParam() id: string): Request {
    return ok(await this.requests.cancel(id), MSG.REQUEST_CANCELLED);
  }
}
