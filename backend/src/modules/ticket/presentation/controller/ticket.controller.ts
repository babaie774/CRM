import { RoleType, AccessSection } from '@modules/base/auth/domain/enum';
import { Roles, AccessArea } from '@modules/base/auth/presentation/decorator';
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
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { TICKET_MESSAGES } from '../../domain/constant';
import {
  assignTicketEndpoint,
  createTicketEndpoint,
  deleteTicketEndpoint,
  escalateTicketEndpoint,
  getTicketEndpoint,
  listTicketsEndpoint,
  messageTicketEndpoint,
  rateTicketEndpoint,
  statusTicketEndpoint,
  summaryTicketsEndpoint,
  updateTicketEndpoint,
} from '../../use-case/config';
import {
  AddTicketMessageRequestDto,
  AssignTicketRequestDto,
  ChangeTicketStatusRequestDto,
  CreateTicketRequestDto,
  EscalateTicketRequestDto,
  RateTicketRequestDto,
  TicketDetailResponseDto,
  TicketListQueryRequestDto,
  TicketResponseDto,
  TicketSummaryResponseDto,
  UpdateTicketRequestDto,
} from '../../use-case/dto';
import { TicketService } from '../../use-case/service';

type DetailResponse = Promise<UnifiedGetResponse<TicketDetailResponseDto>>;

@ApiTags('Tickets')
@Controller('tickets')
@AccessArea(AccessSection.TICKETS)
@Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
export class TicketController {
  constructor(private readonly tickets: TicketService) {}

  @Get()
  @ApiEndpoint(listTicketsEndpoint())
  async list(
    @Query() query: TicketListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<TicketResponseDto>> {
    const page = await this.tickets.findPage(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: TICKET_MESSAGES.LIST_LOADED,
    });
  }

  @Get('summary')
  @ApiEndpoint(summaryTicketsEndpoint())
  async summary(): Promise<UnifiedGetResponse<TicketSummaryResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.tickets.summarize(),
      message: TICKET_MESSAGES.SUMMARY_LOADED,
    });
  }

  @Get(':id')
  @ApiEndpoint(getTicketEndpoint())
  async get(@Param('id', ParseUUIDPipe) id: string): DetailResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.tickets.getDetail(id),
      message: TICKET_MESSAGES.LOADED,
    });
  }

  @Post()
  @ApiEndpoint(createTicketEndpoint())
  async create(@Body() body: CreateTicketRequestDto): DetailResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.tickets.create(body),
      message: TICKET_MESSAGES.CREATED,
      status: HttpStatus.CREATED,
    });
  }

  @Patch(':id')
  @ApiEndpoint(updateTicketEndpoint())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateTicketRequestDto
  ): DetailResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.tickets.update(id, body),
      message: TICKET_MESSAGES.UPDATED,
    });
  }

  @Post(':id/assign')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(assignTicketEndpoint())
  async assign(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: AssignTicketRequestDto
  ): DetailResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.tickets.assign(id, body.assigneeUserId ?? null),
      message: TICKET_MESSAGES.UPDATED,
    });
  }

  @Post(':id/status')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(statusTicketEndpoint())
  async changeStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: ChangeTicketStatusRequestDto
  ): DetailResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.tickets.changeStatus(id, body.status),
      message: TICKET_MESSAGES.STATUS_CHANGED,
    });
  }

  @Post(':id/escalate')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(escalateTicketEndpoint())
  async escalate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: EscalateTicketRequestDto
  ): DetailResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.tickets.escalate(id, body),
      message: TICKET_MESSAGES.ESCALATED,
    });
  }

  @Post(':id/messages')
  @ApiEndpoint(messageTicketEndpoint())
  async addMessage(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: AddTicketMessageRequestDto
  ): DetailResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.tickets.addMessage(id, body),
      message: TICKET_MESSAGES.MESSAGE_ADDED,
      status: HttpStatus.CREATED,
    });
  }

  @Post(':id/rating')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(rateTicketEndpoint())
  async rate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: RateTicketRequestDto
  ): DetailResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.tickets.rate(id, body),
      message: TICKET_MESSAGES.RATED,
    });
  }

  @Delete(':id')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(deleteTicketEndpoint())
  async remove(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.tickets.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: TICKET_MESSAGES.DELETED,
    });
  }
}
