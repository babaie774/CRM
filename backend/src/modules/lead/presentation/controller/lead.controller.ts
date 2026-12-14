import { RoleType, AccessSection } from '@modules/base/auth/domain/enum';
import { Roles, AccessArea } from '@modules/base/auth/presentation/decorator';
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
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { LEAD_MESSAGES } from '../../domain/constant';
import {
  assignLeadEndpoint,
  createLeadEndpoint,
  getLeadEndpoint,
  historyLeadEndpoint,
  listLeadsEndpoint,
  statusLeadEndpoint,
  transferLeadsEndpoint,
  updateLeadEndpoint,
} from '../../use-case/config';
import {
  AssignLeadRequestDto,
  ChangeLeadStatusRequestDto,
  CreateLeadRequestDto,
  LeadHistoryResponseDto,
  LeadListQueryRequestDto,
  LeadResponseDto,
  SaveLeadRequestDto,
  TransferLeadsRequestDto,
  TransferResultResponseDto,
} from '../../use-case/dto';
import {
  LeadAssignmentService,
  LeadQueryService,
  LeadService,
} from '../../use-case/service';

type LeadResponse = Promise<UnifiedGetResponse<LeadResponseDto>>;

@ApiTags('Leads')
@Controller('leads')
@AccessArea(AccessSection.LEADS)
@Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
export class LeadController {
  constructor(
    private readonly leads: LeadService,
    private readonly queries: LeadQueryService,
    private readonly assignment: LeadAssignmentService
  ) {}

  @Get()
  @ApiEndpoint(listLeadsEndpoint())
  async list(
    @Query() query: LeadListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<LeadResponseDto>> {
    const page = await this.queries.findPage(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: LEAD_MESSAGES.LIST_LOADED,
    });
  }

  @Post('transfer')
  @HttpCode(HttpStatus.OK)
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(transferLeadsEndpoint())
  async transfer(
    @Body() body: TransferLeadsRequestDto
  ): Promise<UnifiedGetResponse<TransferResultResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: { moved: await this.assignment.transfer(body) },
      message: LEAD_MESSAGES.TRANSFERRED,
    });
  }

  @Get(':id')
  @ApiEndpoint(getLeadEndpoint())
  async get(@IdParam() id: string): LeadResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.queries.findOne(id),
      message: LEAD_MESSAGES.LOADED,
    });
  }

  @Get(':id/history')
  @ApiEndpoint(historyLeadEndpoint())
  async history(
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<LeadHistoryResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.queries.findHistory(id),
      message: LEAD_MESSAGES.HISTORY_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(createLeadEndpoint())
  async create(@Body() body: CreateLeadRequestDto): LeadResponse {
    const lead = await this.leads.create(body);
    return GetResponseFactory.createGetResponse({
      data: await this.queries.findOne(lead.id),
      message: LEAD_MESSAGES.CREATED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @ApiEndpoint(updateLeadEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveLeadRequestDto
  ): LeadResponse {
    await this.leads.update(id, body);
    return this.respond(id, LEAD_MESSAGES.UPDATED);
  }

  @Post(':id/status')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(statusLeadEndpoint())
  async changeStatus(
    @IdParam() id: string,
    @Body() body: ChangeLeadStatusRequestDto
  ): LeadResponse {
    await this.leads.changeStatus(id, body);
    return this.respond(id, LEAD_MESSAGES.STATUS_CHANGED);
  }

  @Post(':id/assign')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(assignLeadEndpoint())
  async assign(
    @IdParam() id: string,
    @Body() body: AssignLeadRequestDto
  ): LeadResponse {
    const lead = await this.assignment.assign(id, body);
    const [data] = await this.queries.toResponses([lead]);
    return GetResponseFactory.createGetResponse({
      data,
      message: LEAD_MESSAGES.ASSIGNED,
    });
  }

  private async respond(id: string, message: string): LeadResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.queries.findOne(id),
      message,
    });
  }
}
