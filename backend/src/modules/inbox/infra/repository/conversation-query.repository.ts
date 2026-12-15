import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Conversation, ConversationMessage } from '../../domain/entity';
import { MessageDirection } from '../../domain/enum';
import {
  ConversationFilter,
  ConversationQueryPort,
} from '../../domain/interface';

@Injectable()
export class ConversationQueryRepository implements ConversationQueryPort {
  private readonly conversations: TenantScopedRepository<Conversation>;
  private readonly messages: TenantScopedRepository<ConversationMessage>;

  constructor(
    @InjectRepository(Conversation) conversations: Repository<Conversation>,
    @InjectRepository(ConversationMessage)
    messages: Repository<ConversationMessage>,
    context: RequestContextService
  ) {
    this.conversations = new TenantScopedRepository(conversations, context);
    this.messages = new TenantScopedRepository(messages, context);
  }

  async listPage(
    filter: ConversationFilter
  ): Promise<{ items: Conversation[]; total: number }> {
    const query = this.conversations.orm
      .createQueryBuilder('c')
      .where('c.tenant_id = :tenantId', {
        tenantId: this.conversations.tenantId(),
      });
    if (filter.scope === 'mine') {
      query.andWhere('c.owner_user_id = :userId', { userId: filter.userId });
    } else if (filter.scope === 'queue') {
      query.andWhere('c.owner_user_id IS NULL');
    }
    if (filter.status) query.andWhere('c.status = :status', filter);
    if (filter.channelId) query.andWhere('c.channel_id = :channelId', filter);
    if (filter.contactId) query.andWhere('c.contact_id = :contactId', filter);
    if (filter.search) {
      query.andWhere(
        '(c.visitor_name ILIKE :term OR c.visitor_phone ILIKE :term OR c.last_preview ILIKE :term)',
        { term: `%${filter.search.replace(/[%_\\]/g, '\\$&')}%` }
      );
    }
    const [items, total] = await query
      .orderBy('c.last_message_at', 'DESC')
      .skip((filter.page - 1) * filter.limit)
      .take(filter.limit)
      .getManyAndCount();
    return { items, total };
  }

  countRecentIn(conversationId: string, since: Date): Promise<number> {
    return this.messages.orm
      .createQueryBuilder('m')
      .where('m.tenant_id = :tenantId', { tenantId: this.messages.tenantId() })
      .andWhere('m.conversation_id = :conversationId', { conversationId })
      .andWhere('m.direction = :direction', { direction: MessageDirection.IN })
      .andWhere('m.created_at >= :since', { since })
      .getCount();
  }
}
