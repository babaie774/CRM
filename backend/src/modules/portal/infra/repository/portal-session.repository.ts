import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, MoreThan, Not, Repository } from 'typeorm';

import { PortalSession } from '../../domain/entity';
import { PortalSessionRepositoryPort } from '../../domain/interface';

@Injectable()
export class PortalSessionRepository implements PortalSessionRepositoryPort {
  private readonly scoped: TenantScopedRepository<PortalSession>;

  constructor(
    @InjectRepository(PortalSession)
    private readonly orm: Repository<PortalSession>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  create(values: Partial<PortalSession>): Promise<PortalSession> {
    return this.scoped.create(values);
  }

  findActive(id: string): Promise<PortalSession | null> {
    return this.orm.findOne({
      where: { id, revokedAt: IsNull(), expiresAt: MoreThan(new Date()) },
    });
  }

  findActiveForAccount(accountId: string): Promise<PortalSession[]> {
    return this.orm.find({
      where: this.scoped.scopedWhere({
        accountId,
        revokedAt: IsNull(),
        expiresAt: MoreThan(new Date()),
      }),
      order: { lastUsedAt: 'DESC' },
    });
  }

  async rotate(
    id: string,
    refreshTokenHash: string,
    expiresAt: Date
  ): Promise<void> {
    await this.orm.update(
      { id },
      { refreshTokenHash, expiresAt, lastUsedAt: new Date() }
    );
  }

  async revoke(id: string, accountId: string): Promise<boolean> {
    const result = await this.orm.update(
      { id, accountId, revokedAt: IsNull() },
      { revokedAt: new Date() }
    );
    return Boolean(result.affected);
  }

  async revokeAll(accountId: string, exceptId?: string): Promise<void> {
    await this.orm.update(
      {
        accountId,
        revokedAt: IsNull(),
        ...(exceptId ? { id: Not(exceptId) } : {}),
      },
      { revokedAt: new Date() }
    );
  }

  async lastUsedByContacts(contactIds: string[]): Promise<Map<string, Date>> {
    if (contactIds.length === 0) return new Map();
    const rows = await this.scoped
      .scopedQuery('s')
      .innerJoin('portal_account', 'a', 'a.id = s.account_id')
      .select('a.contact_id', 'contactId')
      .addSelect('MAX(s.last_used_at)', 'lastUsedAt')
      .andWhere('a.contact_id IN (:...ids)', { ids: contactIds })
      .groupBy('a.contact_id')
      .getRawMany<{ contactId: string; lastUsedAt: Date }>();
    return new Map(rows.map(row => [row.contactId, new Date(row.lastUsedAt)]));
  }
}
