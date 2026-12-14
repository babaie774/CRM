import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ApiKey, WebhookDelivery, WebhookEndpoint } from './domain/entity';
import {
  API_KEY_LOOKUP_REPOSITORY_TOKEN,
  API_KEY_REPOSITORY_TOKEN,
  WEBHOOK_DELIVERY_REPOSITORY_TOKEN,
  WEBHOOK_ENDPOINT_REPOSITORY_TOKEN,
  WEBHOOK_QUEUE_REPOSITORY_TOKEN,
  WEBHOOK_SENDER_TOKEN,
} from './domain/interface';
import { HttpWebhookSenderGateway } from './infra/gateway';
import {
  ApiKeyLookupRepository,
  ApiKeyRepository,
  WebhookDeliveryRepository,
  WebhookEndpointRepository,
  WebhookQueueRepository,
} from './infra/repository';
import { ApiKeyController, WebhookController } from './presentation/controller';
import { WebhookDeliveryJob } from './presentation/job';
import {
  ApiKeyService,
  WebhookDispatchService,
  WebhookService,
} from './use-case/service';

/** API keys for external systems and outgoing webhooks (16.04, 16.05). */
@Module({
  imports: [
    TypeOrmModule.forFeature([ApiKey, WebhookEndpoint, WebhookDelivery]),
    TenantModule,
  ],
  controllers: [ApiKeyController, WebhookController],
  providers: [
    ApiKeyService,
    WebhookService,
    WebhookDispatchService,
    WebhookDeliveryJob,
    ApiKeyRepository,
    ApiKeyLookupRepository,
    WebhookEndpointRepository,
    WebhookDeliveryRepository,
    WebhookQueueRepository,
    HttpWebhookSenderGateway,
    { provide: API_KEY_REPOSITORY_TOKEN, useExisting: ApiKeyRepository },
    {
      provide: API_KEY_LOOKUP_REPOSITORY_TOKEN,
      useExisting: ApiKeyLookupRepository,
    },
    {
      provide: WEBHOOK_ENDPOINT_REPOSITORY_TOKEN,
      useExisting: WebhookEndpointRepository,
    },
    {
      provide: WEBHOOK_DELIVERY_REPOSITORY_TOKEN,
      useExisting: WebhookDeliveryRepository,
    },
    {
      provide: WEBHOOK_QUEUE_REPOSITORY_TOKEN,
      useExisting: WebhookQueueRepository,
    },
    { provide: WEBHOOK_SENDER_TOKEN, useExisting: HttpWebhookSenderGateway },
  ],
})
export class IntegrationModule {}
