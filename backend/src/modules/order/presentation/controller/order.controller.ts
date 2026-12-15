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

import { ORDER_MESSAGES } from '../../domain/constant';
import {
  activeServicesEndpoint,
  getOrderEndpoint,
  listOrdersEndpoint,
  orderInvoiceEndpoint,
  orderStatusEndpoint,
  saveOrderEndpoint,
} from '../../use-case/config';
import {
  ActiveServiceResponseDto,
  ChangeOrderStatusRequestDto,
  OrderDetailResponseDto,
  OrderListQueryRequestDto,
  OrderResponseDto,
  OrderServicesQueryRequestDto,
  SaveOrderRequestDto,
} from '../../use-case/dto';
import { OrderService } from '../../use-case/service';

type DetailResponse = Promise<UnifiedGetResponse<OrderDetailResponseDto>>;

@ApiTags('Orders')
@Controller('orders')
@AccessArea(AccessSection.ORDERS)
@Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
export class OrderController {
  constructor(private readonly orders: OrderService) {}

  @Get()
  @ApiEndpoint(listOrdersEndpoint())
  async list(
    @Query() query: OrderListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<OrderResponseDto>> {
    const page = await this.orders.findPage(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: ORDER_MESSAGES.LIST_LOADED,
    });
  }

  @Get('services')
  @ApiEndpoint(activeServicesEndpoint())
  async services(
    @Query() query: OrderServicesQueryRequestDto
  ): Promise<UnifiedGetResponse<ActiveServiceResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.orders.findServices(query.contactId),
      message: ORDER_MESSAGES.SERVICES_LOADED,
    });
  }

  @Get(':id')
  @ApiEndpoint(getOrderEndpoint())
  async get(@IdParam() id: string): DetailResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.orders.getOne(id),
      message: ORDER_MESSAGES.LOADED,
    });
  }

  @Post()
  @ApiEndpoint(saveOrderEndpoint())
  async create(@Body() body: SaveOrderRequestDto): DetailResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.orders.create(body),
      message: ORDER_MESSAGES.CREATED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @ApiEndpoint(saveOrderEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveOrderRequestDto
  ): DetailResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.orders.update(id, body),
      message: ORDER_MESSAGES.UPDATED,
    });
  }

  @Post(':id/status')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(orderStatusEndpoint())
  async changeStatus(
    @IdParam() id: string,
    @Body() body: ChangeOrderStatusRequestDto
  ): DetailResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.orders.changeStatus(id, body),
      message: ORDER_MESSAGES.STATUS_CHANGED,
    });
  }

  @Post(':id/invoice')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(orderInvoiceEndpoint())
  async invoice(@IdParam() id: string): DetailResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.orders.createInvoice(id),
      message: ORDER_MESSAGES.INVOICED,
    });
  }
}
