import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { MessageLog } from '../../domain/entity';
import { MessageStatus } from '../../domain/enum';
import {
  MessageDeliveryUpdate,
  MessageQueueRepositoryPort,
  QueuedMessage,
} from '../../domain/interface';

/** Cross-tenant queue of bulk SMS for the worker. Never used by HTTP routes. */
@Injectable()
export class MessageQueueRepository implements MessageQueueRepositoryPort {
  constructor(
    @InjectRepository(MessageLog) private readonly orm: Repository<MessageLog>
  ) {}

  /**
   * queued -> sending in one statement; SKIP LOCKED lets parallel workers
   * take different rows, so no SMS goes out twice.
   */
  async claimQueued(limit: number): Promise<QueuedMessage[]> {
    const rows: [QueuedMessage[], number] = await this.orm.query(
      `UPDATE message_log SET status = $1, updated_at = now()
       WHERE id IN (
         SELECT id FROM message_log
         WHERE status = $2 AND deleted_at IS NULL
         ORDER BY created_at
         LIMIT $3
         FOR UPDATE SKIP LOCKED
       )
       RETURNING id, recipient, body`,
      [MessageStatus.SENDING, MessageStatus.QUEUED, limit]
    );
    return rows[0];
  }

  async markDelivered(
    id: string,
    update: MessageDeliveryUpdate
  ): Promise<void> {
    await this.orm.update({ id }, update);
  }
}
