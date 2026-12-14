import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { LeadSource, LeadSourceCredentials } from '../../domain/entity';
import { LeadSourceRepositoryPort } from '../../domain/interface';

@Injectable()
export class LeadSourceRepository implements LeadSourceRepositoryPort {
  private readonly scoped: TenantScopedRepository<LeadSource>;

  constructor(
    @InjectRepository(LeadSource) repository: Repository<LeadSource>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(repository, context);
  }

  findByToken(token: string): Promise<LeadSource | null> {
    return this.scoped.orm.findOne({ where: { token } });
  }

  async findCredentials(sourceId: string): Promise<LeadSourceCredentials> {
    const row = await this.scoped.orm
      .createQueryBuilder('source')
      .addSelect('source.credentials')
      .where('source.id = :sourceId AND source.tenant_id = :tenantId', {
        sourceId,
        tenantId: this.scoped.tenantId(),
      })
      .getOne();
    return row?.credentials ?? {};
  }

  async saveCredentials(
    sourceId: string,
    credentials: LeadSourceCredentials
  ): Promise<void> {
    await this.scoped.orm.update(
      { id: sourceId, tenantId: this.scoped.tenantId() },
      { credentials }
    );
  }

  async markReceived(
    sourceId: string,
    created: number,
    error: string | null
  ): Promise<void> {
    await this.scoped.orm
      .createQueryBuilder()
      .update(LeadSource)
      .set({
        leadCount: () => `lead_count + ${Number(created)}`,
        lastReceivedAt: new Date(),
        lastError: error,
      })
      .where('id = :sourceId AND tenant_id = :tenantId', {
        sourceId,
        tenantId: this.scoped.tenantId(),
      })
      .execute();
  }
}
