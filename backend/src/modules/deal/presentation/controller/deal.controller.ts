import {
  PackageKey,
  RoleType,
  AccessSection,
} from '@modules/base/auth/domain/enum';
import {
  RequirePackage,
  Roles,
  AccessArea,
} from '@modules/base/auth/presentation/decorator';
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
import { CreatedOrder } from '@modules/order/use-case/port';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { DEAL_MESSAGES } from '../../domain/constant';
import { Deal } from '../../domain/entity';
import {
  closeDealEndpoint,
  dealBoardEndpoint,
  dealHistoryEndpoint,
  dealOrderEndpoint,
  deleteDealEndpoint,
  getDealEndpoint,
  listDealsEndpoint,
  moveDealEndpoint,
  reopenDealEndpoint,
  saveDealEndpoint,
} from '../../use-case/config';
import {
  BoardQueryRequestDto,
  BoardResponseDto,
  DealHistoryResponseDto,
  DealListQueryRequestDto,
  DealResponseDto,
  LoseDealRequestDto,
  MoveDealRequestDto,
  ReopenDealRequestDto,
  SaveDealRequestDto,
} from '../../use-case/dto';
import {
  DealOrderService,
  DealQueryService,
  DealService,
} from '../../use-case/service';

type DealResponse = Promise<UnifiedGetResponse<DealResponseDto>>;

@ApiTags('Deals')
@Controller('deals')
@AccessArea(AccessSection.DEALS)
@RequirePackage(PackageKey.MARKETING)
@Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
export class DealController {
  constructor(
    private readonly deals: DealService,
    private readonly queries: DealQueryService,
    private readonly dealOrders: DealOrderService
  ) {}

  @Get()
  @ApiEndpoint(listDealsEndpoint())
  async list(
    @Query() query: DealListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<DealResponseDto>> {
    const page = await this.queries.findPage(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: DEAL_MESSAGES.LIST_LOADED,
    });
  }

  @Get('board')
  @ApiEndpoint(dealBoardEndpoint())
  async board(
    @Query() query: BoardQueryRequestDto
  ): Promise<UnifiedGetResponse<BoardResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.queries.board(query.pipelineId),
      message: DEAL_MESSAGES.BOARD_LOADED,
    });
  }

  @Get(':id')
  @ApiEndpoint(getDealEndpoint())
  async getOne(@IdParam() id: string): DealResponse {
    return this.respond(await this.deals.getById(id), DEAL_MESSAGES.LOADED);
  }

  @Get(':id/history')
  @ApiEndpoint(dealHistoryEndpoint())
  async history(
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<DealHistoryResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.queries.history(await this.deals.getById(id)),
      message: DEAL_MESSAGES.HISTORY_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(saveDealEndpoint())
  async create(@Body() body: SaveDealRequestDto): DealResponse {
    return this.respond(
      await this.deals.create(body),
      DEAL_MESSAGES.CREATED,
      HttpStatus.CREATED
    );
  }

  @Put(':id')
  @ApiEndpoint(saveDealEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveDealRequestDto
  ): DealResponse {
    return this.respond(
      await this.deals.update(id, body),
      DEAL_MESSAGES.UPDATED
    );
  }

  @Post(':id/move')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(moveDealEndpoint())
  async move(
    @IdParam() id: string,
    @Body() body: MoveDealRequestDto
  ): DealResponse {
    return this.respond(
      await this.deals.move(id, body.stageId),
      DEAL_MESSAGES.MOVED
    );
  }

  @Post(':id/won')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(closeDealEndpoint())
  async won(@IdParam() id: string): DealResponse {
    return this.respond(await this.deals.win(id), DEAL_MESSAGES.WON);
  }

  @Post(':id/order')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(dealOrderEndpoint())
  async toOrder(
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<CreatedOrder>> {
    return GetResponseFactory.createGetResponse({
      data: await this.dealOrders.toOrder(id),
      message: DEAL_MESSAGES.ORDER_CREATED,
    });
  }

  @Post(':id/lost')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(closeDealEndpoint())
  async lost(
    @IdParam() id: string,
    @Body() body: LoseDealRequestDto
  ): DealResponse {
    return this.respond(
      await this.deals.lose(id, body.reason),
      DEAL_MESSAGES.LOST
    );
  }

  @Post(':id/reopen')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(reopenDealEndpoint())
  async reopen(
    @IdParam() id: string,
    @Body() body: ReopenDealRequestDto
  ): DealResponse {
    return this.respond(
      await this.deals.reopen(id, body.reason, body.stageId),
      DEAL_MESSAGES.REOPENED
    );
  }

  @Delete(':id')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(deleteDealEndpoint())
  async remove(@IdParam() id: string): Promise<UnifiedGetResponse<null>> {
    await this.deals.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: DEAL_MESSAGES.DELETED,
    });
  }

  private async respond(
    deal: Deal,
    message: string,
    status = HttpStatus.OK
  ): DealResponse {
    const [data] = await this.queries.toResponses([deal]);
    return GetResponseFactory.createGetResponse({ data, message, status });
  }
}
