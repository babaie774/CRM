import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';

import { CampaignMessage, CampaignMessageRecipient } from '../../domain/entity';
import { CampaignMessageStatus, MessageVariant } from '../../domain/enum';
import {
  CampaignMessageRepositoryPort,
  DueMessage,
  MessageStats,
} from '../../domain/interface';

@Injectable()
export class CampaignMessageRepository implements CampaignMessageRepositoryPort {
  private readonly messages: TenantScopedRepository<CampaignMessage>;
  private readonly recipients: TenantScopedRepository<CampaignMessageRecipient>;

  constructor(
    @InjectRepository(CampaignMessage) orm: Repository<CampaignMessage>,
    @InjectRepository(CampaignMessageRecipient)
    recipientOrm: Repository<CampaignMessageRecipient>,
    context: RequestContextService
  ) {
    this.messages = new TenantScopedRepository(orm, context);
    this.recipients = new TenantScopedRepository(recipientOrm, context);
  }

  findPage(page: PageRequest): Promise<Page<CampaignMessage>> {
    return this.messages.findPage({}, page, { scheduledAt: 'DESC' });
  }

  findById(id: string): Promise<CampaignMessage | null> {
    return this.messages.findById(id);
  }

  create(values: Partial<CampaignMessage>): Promise<CampaignMessage> {
    return this.messages.create(values as DeepPartial<CampaignMessage>);
  }

  save(row: CampaignMessage): Promise<CampaignMessage> {
    return this.messages.save(row);
  }

  /**
   * Per message and variant: recipients, sent, who logged an inbound
   * activity and who converted a lead or won a deal within the window.
   */
  async stats(
    messageIds: string[],
    resultDays: number
  ): Promise<MessageStats[]> {
    if (!messageIds.length) return [];
    const rows: Record<string, string>[] = await this.recipients.orm.query(
      `SELECT r.message_id, r.variant, COUNT(*) AS recipients,
              COUNT(*) FILTER (WHERE r.is_sent) AS sent,
              COUNT(*) FILTER (WHERE EXISTS (
                SELECT 1 FROM activity a
                WHERE a.tenant_id = r.tenant_id AND a.contact_id = r.contact_id
                  AND a.deleted_at IS NULL AND a.direction = 'inbound'
                  AND a.occurred_at >= m.sent_at
                  AND a.occurred_at < m.sent_at + $3 * interval '1 day')) AS replied,
              COUNT(*) FILTER (WHERE EXISTS (
                SELECT 1 FROM lead l
                WHERE l.tenant_id = r.tenant_id AND l.contact_id = r.contact_id
                  AND l.deleted_at IS NULL AND l.status = 'converted'
                  AND l.closed_at >= m.sent_at
                  AND l.closed_at < m.sent_at + $3 * interval '1 day')
                OR EXISTS (
                SELECT 1 FROM deal d
                WHERE d.tenant_id = r.tenant_id AND d.contact_id = r.contact_id
                  AND d.deleted_at IS NULL AND d.status = 'won'
                  AND d.closed_at >= m.sent_at
                  AND d.closed_at < m.sent_at + $3 * interval '1 day')) AS converted
       FROM campaign_message_recipient r
       JOIN campaign_message m ON m.id = r.message_id
       WHERE r.tenant_id = $1 AND r.message_id = ANY($2::uuid[])
       GROUP BY r.message_id, r.variant`,
      [this.messages.tenantId(), messageIds, resultDays]
    );
    return rows.map(row => ({
      messageId: row.message_id,
      variant: row.variant as MessageVariant,
      recipients: Number(row.recipients),
      sent: Number(row.sent),
      replied: Number(row.replied),
      converted: Number(row.converted),
    }));
  }

  async addRecipients(
    messageId: string,
    rows: { contactId: string; variant: MessageVariant }[]
  ): Promise<void> {
    if (!rows.length) return;
    const tenantId = this.messages.tenantId();
    await this.recipients.orm
      .createQueryBuilder()
      .insert()
      .values(rows.map(row => ({ ...row, messageId, tenantId })))
      .orIgnore()
      .execute();
  }

  async markSent(messageId: string, contactId: string): Promise<void> {
    await this.recipients
      .scopedUpdate()
      .set({ isSent: true })
      .andWhere('message_id = :messageId AND contact_id = :contactId', {
        messageId,
        contactId,
      })
      .execute();
  }

  /** Cross-tenant on purpose; SKIP LOCKED lets two workers share the queue. */
  async claimDue(limit: number): Promise<DueMessage[]> {
    const [rows]: [{ id: string; tenant_id: string }[], number] =
      await this.messages.orm.query(
        `UPDATE campaign_message SET status = $1, updated_at = now()
         WHERE id IN (
           SELECT id FROM campaign_message
           WHERE status = $2 AND deleted_at IS NULL AND scheduled_at <= now()
           ORDER BY scheduled_at LIMIT $3 FOR UPDATE SKIP LOCKED)
         RETURNING id, tenant_id`,
        [CampaignMessageStatus.SENDING, CampaignMessageStatus.SCHEDULED, limit]
      );
    return rows.map(row => ({ id: row.id, tenantId: row.tenant_id }));
  }

  async setStatus(id: string, status: CampaignMessageStatus): Promise<void> {
    await this.messages
      .scopedUpdate()
      .set({
        status,
        ...(status === CampaignMessageStatus.SENT
          ? { sentAt: new Date() }
          : {}),
      })
      .andWhere('id = :id', { id })
      .execute();
  }
}
