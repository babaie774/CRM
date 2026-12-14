import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ChannelCredentials, InboxChannel } from '../../domain/entity';
import { InboxChannelPort } from '../../domain/interface';

@Injectable()
export class InboxChannelRepository implements InboxChannelPort {
  private readonly scoped: TenantScopedRepository<InboxChannel>;

  constructor(
    @InjectRepository(InboxChannel) repository: Repository<InboxChannel>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(repository, context);
  }

  findByToken(token: string): Promise<InboxChannel | null> {
    return this.scoped.orm.findOne({ where: { token } });
  }

  async findCredentials(channelId: string): Promise<ChannelCredentials> {
    const row = await this.scoped.orm
      .createQueryBuilder('channel')
      .addSelect('channel.credentials')
      .where('channel.id = :channelId AND channel.tenant_id = :tenantId', {
        channelId,
        tenantId: this.scoped.tenantId(),
      })
      .getOne();
    return row?.credentials ?? {};
  }

  async saveCredentials(
    channelId: string,
    values: ChannelCredentials
  ): Promise<void> {
    await this.scoped.orm.update(
      { id: channelId, tenantId: this.scoped.tenantId() },
      { credentials: values }
    );
  }

  takeNextMember(channelId: string): Promise<string | null> {
    const tenantId = this.scoped.tenantId();
    return this.scoped.orm.manager.transaction(async manager => {
      const channel = await manager.findOne(InboxChannel, {
        where: { id: channelId, tenantId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!channel || channel.memberIds.length === 0) return null;
      const index = channel.nextMemberIndex % channel.memberIds.length;
      channel.nextMemberIndex = (index + 1) % channel.memberIds.length;
      await manager.save(channel);
      return channel.memberIds[index];
    });
  }
}
