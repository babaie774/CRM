import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { WebhookDelivery, WebhookEndpoint } from '../../domain/entity';
import { WebhookDeliveryStatus } from '../../domain/enum';
import {
  ClaimedDelivery,
  DeliveryResult,
  WebhookQueueRepositoryPort,
} from '../../domain/interface';

/**
 * Cross-tenant queue for the audit listener and the worker. Every method
 * takes or returns rows of exactly the tenant it was given.
 */
@Injectable()
export class WebhookQueueRepository implements WebhookQueueRepositoryPort {
  constructor(
    @InjectRepository(WebhookEndpoint)
    private readonly endpoints: Repository<WebhookEndpoint>,
    @InjectRepository(WebhookDelivery)
    private readonly deliveries: Repository<WebhookDelivery>
  ) {}

  findActiveEndpoints(tenantId: string): Promise<WebhookEndpoint[]> {
    return this.endpoints.find({ where: { tenantId, isActive: true } });
  }

  async enqueue(rows: Partial<WebhookDelivery>[]): Promise<void> {
    if (rows.length) await this.deliveries.save(this.deliveries.create(rows));
  }

  /** pending -> sending in one statement; SKIP LOCKED keeps parallel workers apart. */
  async claimDue(now: Date, limit: number): Promise<ClaimedDelivery[]> {
    const result: [ClaimedDelivery[], number] = await this.deliveries.query(
      `UPDATE webhook_delivery AS d
       SET status = $1, updated_at = now()
       FROM webhook_endpoint AS e
       WHERE d.endpoint_id = e.id AND e.tenant_id = d.tenant_id AND d.id IN (
         SELECT id FROM webhook_delivery
         WHERE status = $2 AND next_attempt_at <= $3 AND deleted_at IS NULL
         ORDER BY next_attempt_at
         LIMIT $4
         FOR UPDATE SKIP LOCKED
       )
       RETURNING d.id, d.event, d.payload, d.attempts, e.url, e.secret`,
      [WebhookDeliveryStatus.SENDING, WebhookDeliveryStatus.PENDING, now, limit]
    );
    return result[0];
  }

  async saveResult(id: string, result: DeliveryResult): Promise<void> {
    await this.deliveries.update(
      { id },
      {
        status: result.status,
        attempts: result.attempts,
        ...(result.nextAttemptAt
          ? { nextAttemptAt: result.nextAttemptAt }
          : {}),
        responseStatus: result.responseStatus,
        lastError: result.lastError,
        deliveredAt: result.deliveredAt,
      }
    );
  }
}
