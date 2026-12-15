import {
  AUDIT_RECORDED_EVENT,
  AuditRecordedEvent,
} from '@modules/base/audit/domain/event';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import {
  WEBHOOK_ENTITY_TYPES,
  WEBHOOK_USER_AGENT,
} from '../../domain/constant';
import { WebhookDeliveryStatus } from '../../domain/enum';
import {
  ClaimedDelivery,
  DeliveryResult,
  WEBHOOK_QUEUE_REPOSITORY_TOKEN,
  WEBHOOK_SENDER_TOKEN,
  WebhookQueueRepositoryPort,
  WebhookSenderPort,
} from '../../domain/interface';
import { isSubscribed, nextRetryAt, signWebhook } from '../../domain/util';

const MS_IN_SECOND = 1000;

/**
 * Turns history entries into webhook deliveries and sends them from the
 * worker, signed, with retries (16.05). The payload is thin: the receiver
 * reads the record through the API when it needs more.
 */
@Injectable()
export class WebhookDispatchService {
  private readonly logger = new Logger(WebhookDispatchService.name);

  constructor(
    @Inject(WEBHOOK_QUEUE_REPOSITORY_TOKEN)
    private readonly queue: WebhookQueueRepositoryPort,
    @Inject(WEBHOOK_SENDER_TOKEN) private readonly sender: WebhookSenderPort
  ) {}

  @OnEvent(AUDIT_RECORDED_EVENT, { async: true, promisify: true })
  async onAuditRecorded(change: AuditRecordedEvent): Promise<void> {
    if (!WEBHOOK_ENTITY_TYPES.includes(change.entityType)) return;
    const event = `${change.entityType}.${change.action}`;
    const endpoints = await this.queue.findActiveEndpoints(change.tenantId);
    const targets = endpoints.filter(endpoint =>
      isSubscribed(endpoint.events, event)
    );
    await this.queue.enqueue(
      targets.map(endpoint => ({
        tenantId: change.tenantId,
        endpointId: endpoint.id,
        event,
        payload: {
          event,
          recordType: change.entityType,
          recordId: change.entityId,
          action: change.action,
          actorUserId: change.actorUserId,
          occurredAt: change.occurredAt.toISOString(),
        },
        status: WebhookDeliveryStatus.PENDING,
        nextAttemptAt: change.occurredAt,
      }))
    );
  }

  /** Worker: sends one batch of due deliveries; returns how many were tried. */
  async sendDue(batchSize: number): Promise<number> {
    const batch = await this.queue.claimDue(new Date(), batchSize);
    for (const delivery of batch) {
      await this.queue.saveResult(delivery.id, await this.deliver(delivery));
    }
    if (batch.length)
      this.logger.log(`Tried ${batch.length} webhook deliveries`);
    return batch.length;
  }

  private async deliver(delivery: ClaimedDelivery): Promise<DeliveryResult> {
    const body = JSON.stringify({ id: delivery.id, ...delivery.payload });
    const timestamp = String(Math.floor(Date.now() / MS_IN_SECOND));
    const result = await this.sender.send(
      delivery.url,
      {
        'x-crm-event': delivery.event,
        'x-crm-delivery': delivery.id,
        'x-crm-timestamp': timestamp,
        'x-crm-signature': `sha256=${signWebhook(delivery.secret, timestamp, body)}`,
        'idempotency-key': delivery.id,
        'user-agent': WEBHOOK_USER_AGENT,
      },
      body
    );
    const attempts = delivery.attempts + 1;
    const now = new Date();
    if (result.isDelivered) {
      return {
        status: WebhookDeliveryStatus.SUCCEEDED,
        attempts,
        nextAttemptAt: null,
        responseStatus: result.responseStatus,
        lastError: null,
        deliveredAt: now,
      };
    }
    const retryAt = nextRetryAt(attempts, now);
    return {
      status: retryAt
        ? WebhookDeliveryStatus.PENDING
        : WebhookDeliveryStatus.FAILED,
      attempts,
      nextAttemptAt: retryAt,
      responseStatus: result.responseStatus,
      lastError: result.error,
      deliveredAt: null,
    };
  }
}
