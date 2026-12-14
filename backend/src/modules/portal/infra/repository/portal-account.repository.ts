import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';

import { PortalAccount } from '../../domain/entity';
import {
  PortalAccountFilter,
  PortalAccountRepositoryPort,
  PortalInviteLookupPort,
} from '../../domain/interface';

const SECRETS = ['passwordHash', 'resetCodeHash'] as const;

@Injectable()
export class PortalAccountRepository
  implements PortalAccountRepositoryPort, PortalInviteLookupPort
{
  private readonly scoped: TenantScopedRepository<PortalAccount>;

  constructor(
    @InjectRepository(PortalAccount)
    private readonly orm: Repository<PortalAccount>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findPage(
    filter: PortalAccountFilter,
    page: PageRequest
  ): Promise<Page<PortalAccount>> {
    const where: FindOptionsWhere<PortalAccount> = {
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.contactId ? { contactId: filter.contactId } : {}),
    };
    return this.scoped.findPage(where, page, { createdAt: 'DESC' });
  }

  findById(id: string): Promise<PortalAccount | null> {
    return this.scoped.findById(id);
  }

  findByContact(contactId: string): Promise<PortalAccount | null> {
    return this.orm.findOne({ where: this.scoped.scopedWhere({ contactId }) });
  }

  findByPhoneWithSecrets(phone: string): Promise<PortalAccount | null> {
    return this.withSecrets({ phone });
  }

  findByIdWithSecrets(id: string): Promise<PortalAccount | null> {
    return this.withSecrets({ id });
  }

  /** Any tenant: the token is the only thing an invite link carries. */
  findByInviteHash(inviteTokenHash: string): Promise<PortalAccount | null> {
    return this.orm.findOne({ where: { inviteTokenHash } });
  }

  create(values: Partial<PortalAccount>): Promise<PortalAccount> {
    return this.scoped.create(values);
  }

  async update(id: string, values: Partial<PortalAccount>): Promise<void> {
    await this.orm.update(this.scoped.scopedWhere({ id }), values as never);
  }

  private withSecrets(
    where: FindOptionsWhere<PortalAccount>
  ): Promise<PortalAccount | null> {
    const query = this.scoped.scopedQuery('account').andWhere(where);
    SECRETS.forEach(column => query.addSelect(`account.${column}`));
    return query.getOne();
  }
}
