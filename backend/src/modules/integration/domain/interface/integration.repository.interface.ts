import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { ApiKey, WebhookDelivery, WebhookEndpoint } from '../entity';
import { WebhookDeliveryStatus } from '../enum';

export interface ApiKeyRepositoryPort {
  findAll(): Promise<ApiKey[]>;
  countActive(now: Date): Promise<number>;
  findById(id: string): Promise<ApiKey | null>;
  create(values: Partial<ApiKey>): Promise<ApiKey>;
  save(key: ApiKey): Promise<ApiKey>;
}

export const API_KEY_REPOSITORY_TOKEN = Symbol('API_KEY_REPOSITORY_TOKEN');

/** Runs before a tenant is known (the key tells it); crosses tenants on purpose. */
export interface ApiKeyLookupRepositoryPort {
  findByHash(hash: string): Promise<ApiKey | null>;
  touch(id: string, at: Date): Promise<void>;
}

export const API_KEY_LOOKUP_REPOSITORY_TOKEN = Symbol(
  'API_KEY_LOOKUP_REPOSITORY_TOKEN'
);

export interface WebhookEndpointRepositoryPort {
  findAll(): Promise<WebhookEndpoint[]>;
  count(): Promise<number>;
  findById(id: string): Promise<WebhookEndpoint | null>;
  create(values: Partial<WebhookEndpoint>): Promise<WebhookEndpoint>;
  save(endpoint: WebhookEndpoint): Promise<WebhookEndpoint>;
  softDelete(id: string): Promise<void>;
}

export const WEBHOOK_ENDPOINT_REPOSITORY_TOKEN = Symbol(
  'WEBHOOK_ENDPOINT_REPOSITORY_TOKEN'
);

export interface WebhookDeliveryRepositoryPort {
  findPage(
    endpointId: string,
    page: PageRequest
  ): Promise<Page<WebhookDelivery>>;
  findById(id: string): Promise<WebhookDelivery | null>;
  create(values: Partial<WebhookDelivery>): Promise<WebhookDelivery>;
  save(delivery: WebhookDelivery): Promise<WebhookDelivery>;
}

export const WEBHOOK_DELIVERY_REPOSITORY_TOKEN = Symbol(
  'WEBHOOK_DELIVERY_REPOSITORY_TOKEN'
);

export interface ClaimedDelivery {
  id: string;
  event: string;
  payload: Record<string, unknown>;
  attempts: number;
  url: string;
  secret: string;
}

export interface DeliveryResult {
  status: WebhookDeliveryStatus;
  attempts: number;
  nextAttemptAt: Date | null;
  responseStatus: number | null;
  lastError: string | null;
  deliveredAt: Date | null;
}

/** Worker and event side: crosses tenants on purpose, tenant id is explicit. */
export interface WebhookQueueRepositoryPort {
  findActiveEndpoints(tenantId: string): Promise<WebhookEndpoint[]>;
  enqueue(deliveries: Partial<WebhookDelivery>[]): Promise<void>;
  /** Due pending deliveries -> sending, with their endpoint's url and secret. */
  claimDue(now: Date, limit: number): Promise<ClaimedDelivery[]>;
  saveResult(id: string, result: DeliveryResult): Promise<void>;
}

export const WEBHOOK_QUEUE_REPOSITORY_TOKEN = Symbol(
  'WEBHOOK_QUEUE_REPOSITORY_TOKEN'
);

export interface WebhookSendResult {
  isDelivered: boolean;
  responseStatus: number | null;
  error: string | null;
}

/** HTTP POST to the receiver; refuses private addresses after DNS lookup. */
export interface WebhookSenderPort {
  send(
    url: string,
    headers: Record<string, string>,
    body: string
  ): Promise<WebhookSendResult>;
}

export const WEBHOOK_SENDER_TOKEN = Symbol('WEBHOOK_SENDER_TOKEN');
