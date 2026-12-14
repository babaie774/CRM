import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import {
  INTEGRATION_MESSAGES,
  WEBHOOK_MAX_PER_TENANT,
  WEBHOOK_TEST_EVENT,
} from '../../domain/constant';
import { WebhookEndpoint } from '../../domain/entity';
import { WebhookDeliveryStatus } from '../../domain/enum';
import {
  WEBHOOK_DELIVERY_REPOSITORY_TOKEN,
  WEBHOOK_ENDPOINT_REPOSITORY_TOKEN,
  WebhookDeliveryRepositoryPort,
  WebhookEndpointRepositoryPort,
} from '../../domain/interface';
import {
  createWebhookSecret,
  isAllowedWebhookUrl,
  isKnownWebhookEvent,
  WEBHOOK_EVENT_NAMES,
} from '../../domain/util';
import {
  SaveWebhookRequestDto,
  WebhookDeliveryQueryRequestDto,
  WebhookDeliveryResponseDto,
  WebhookResponseDto,
  WebhookWithSecretResponseDto,
} from '../dto';

/** Webhook endpoints of the tenant and their delivery log (16.05). */
@Injectable()
export class WebhookService {
  constructor(
    @Inject(WEBHOOK_ENDPOINT_REPOSITORY_TOKEN)
    private readonly endpoints: WebhookEndpointRepositoryPort,
    @Inject(WEBHOOK_DELIVERY_REPOSITORY_TOKEN)
    private readonly deliveries: WebhookDeliveryRepositoryPort,
    private readonly context: RequestContextService
  ) {}

  eventNames(): string[] {
    return [...WEBHOOK_EVENT_NAMES];
  }

  async findAll(): Promise<WebhookResponseDto[]> {
    const rows = await this.endpoints.findAll();
    return rows.map(row => WebhookResponseDto.fromEntity(row));
  }

  async create(
    input: SaveWebhookRequestDto
  ): Promise<WebhookWithSecretResponseDto> {
    if ((await this.endpoints.count()) >= WEBHOOK_MAX_PER_TENANT) {
      throw AppException.badRequest(INTEGRATION_MESSAGES.WEBHOOK_LIMIT);
    }
    const endpoint = await this.endpoints.create({
      ...prepare(input),
      secret: createWebhookSecret(),
      createdByUserId: this.context.getUserId(),
    });
    return withSecret(endpoint);
  }

  async update(
    id: string,
    input: SaveWebhookRequestDto
  ): Promise<WebhookResponseDto> {
    const endpoint = await this.getById(id);
    Object.assign(endpoint, prepare(input));
    return WebhookResponseDto.fromEntity(await this.endpoints.save(endpoint));
  }

  async rotateSecret(id: string): Promise<WebhookWithSecretResponseDto> {
    const endpoint = await this.getById(id);
    endpoint.secret = createWebhookSecret();
    return withSecret(await this.endpoints.save(endpoint));
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.endpoints.softDelete(id);
  }

  /** Queues a webhook.test event so the receiver can check the signature. */
  async sendTest(id: string): Promise<WebhookDeliveryResponseDto> {
    const endpoint = await this.getById(id);
    const delivery = await this.deliveries.create({
      endpointId: endpoint.id,
      event: WEBHOOK_TEST_EVENT,
      payload: { event: WEBHOOK_TEST_EVENT, occurredAt: new Date() },
      status: WebhookDeliveryStatus.PENDING,
      nextAttemptAt: new Date(),
    });
    return WebhookDeliveryResponseDto.fromEntity(delivery);
  }

  async findDeliveries(
    id: string,
    query: WebhookDeliveryQueryRequestDto
  ): Promise<Page<WebhookDeliveryResponseDto>> {
    await this.getById(id);
    const page = await this.deliveries.findPage(id, query.toPageRequest());
    return {
      ...page,
      items: page.items.map(item =>
        WebhookDeliveryResponseDto.fromEntity(item)
      ),
    };
  }

  /** A failed delivery goes back to the queue with a fresh set of retries. */
  async redeliver(deliveryId: string): Promise<WebhookDeliveryResponseDto> {
    const delivery = await this.deliveries.findById(deliveryId);
    if (!delivery) {
      throw AppException.notFound(INTEGRATION_MESSAGES.DELIVERY_NOT_FOUND);
    }
    delivery.status = WebhookDeliveryStatus.PENDING;
    delivery.attempts = 0;
    delivery.nextAttemptAt = new Date();
    return WebhookDeliveryResponseDto.fromEntity(
      await this.deliveries.save(delivery)
    );
  }

  private async getById(id: string): Promise<WebhookEndpoint> {
    const endpoint = await this.endpoints.findById(id);
    if (!endpoint) {
      throw AppException.notFound(INTEGRATION_MESSAGES.WEBHOOK_NOT_FOUND);
    }
    return endpoint;
  }
}

const prepare = (input: SaveWebhookRequestDto): Partial<WebhookEndpoint> => {
  const url = input.url.trim();
  if (!isAllowedWebhookUrl(url)) {
    throw AppException.badRequest(INTEGRATION_MESSAGES.WEBHOOK_URL_INVALID);
  }
  const events = Array.from(new Set(input.events));
  if (!events.every(isKnownWebhookEvent)) {
    throw AppException.badRequest(INTEGRATION_MESSAGES.WEBHOOK_EVENTS_INVALID);
  }
  return {
    url,
    description: input.description?.trim() || null,
    events,
    isActive: input.isActive ?? true,
  };
};

const withSecret = (
  endpoint: WebhookEndpoint
): WebhookWithSecretResponseDto => ({
  ...WebhookResponseDto.fromEntity(endpoint),
  secret: endpoint.secret,
});
