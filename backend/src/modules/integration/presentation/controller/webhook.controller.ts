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

import { INTEGRATION_MESSAGES } from '../../domain/constant';
import {
  deleteWebhookEndpoint,
  listWebhooksEndpoint,
  redeliverWebhookEndpoint,
  rotateWebhookSecretEndpoint,
  saveWebhookEndpoint,
  testWebhookEndpoint,
  webhookDeliveriesEndpoint,
  webhookEventsEndpoint,
} from '../../use-case/config';
import {
  SaveWebhookRequestDto,
  WebhookDeliveryQueryRequestDto,
  WebhookDeliveryResponseDto,
  WebhookEventCatalogResponseDto,
  WebhookResponseDto,
  WebhookWithSecretResponseDto,
} from '../../use-case/dto';
import { WebhookService } from '../../use-case/service';

type DeliveryResponse = Promise<UnifiedGetResponse<WebhookDeliveryResponseDto>>;
type SecretResponse = Promise<UnifiedGetResponse<WebhookWithSecretResponseDto>>;

@ApiTags('Webhooks')
@Controller('webhooks')
@Roles(RoleType.OWNER)
export class WebhookController {
  constructor(private readonly webhooks: WebhookService) {}

  @Get('events')
  @ApiEndpoint(webhookEventsEndpoint())
  events(): UnifiedGetResponse<WebhookEventCatalogResponseDto> {
    return GetResponseFactory.createGetResponse({
      data: { events: this.webhooks.eventNames() },
      message: INTEGRATION_MESSAGES.WEBHOOKS_LOADED,
    });
  }

  @Get()
  @ApiEndpoint(listWebhooksEndpoint())
  async list(): Promise<UnifiedGetResponse<WebhookResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.webhooks.findAll(),
      message: INTEGRATION_MESSAGES.WEBHOOKS_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(saveWebhookEndpoint())
  async create(@Body() body: SaveWebhookRequestDto): SecretResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.webhooks.create(body),
      message: INTEGRATION_MESSAGES.WEBHOOK_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @ApiEndpoint(saveWebhookEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveWebhookRequestDto
  ): Promise<UnifiedGetResponse<WebhookResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.webhooks.update(id, body),
      message: INTEGRATION_MESSAGES.WEBHOOK_SAVED,
    });
  }

  @Post(':id/rotate-secret')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(rotateWebhookSecretEndpoint())
  async rotate(@IdParam() id: string): SecretResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.webhooks.rotateSecret(id),
      message: INTEGRATION_MESSAGES.SECRET_ROTATED,
    });
  }

  @Post(':id/test')
  @ApiEndpoint(testWebhookEndpoint())
  async test(@IdParam() id: string): DeliveryResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.webhooks.sendTest(id),
      message: INTEGRATION_MESSAGES.TEST_QUEUED,
      status: HttpStatus.CREATED,
    });
  }

  @Get(':id/deliveries')
  @ApiEndpoint(webhookDeliveriesEndpoint())
  async deliveries(
    @IdParam() id: string,
    @Query() query: WebhookDeliveryQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<WebhookDeliveryResponseDto>> {
    const page = await this.webhooks.findDeliveries(id, query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: INTEGRATION_MESSAGES.DELIVERIES_LOADED,
    });
  }

  @Post('deliveries/:deliveryId/redeliver')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(redeliverWebhookEndpoint())
  async redeliver(@IdParam('deliveryId') deliveryId: string): DeliveryResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.webhooks.redeliver(deliveryId),
      message: INTEGRATION_MESSAGES.DELIVERY_REQUEUED,
    });
  }

  @Delete(':id')
  @ApiEndpoint(deleteWebhookEndpoint())
  async remove(@IdParam() id: string): Promise<UnifiedGetResponse<null>> {
    await this.webhooks.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: INTEGRATION_MESSAGES.WEBHOOK_DELETED,
    });
  }
}
