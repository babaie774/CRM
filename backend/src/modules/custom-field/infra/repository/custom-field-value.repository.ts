import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CustomFieldValue } from '../../domain/entity';
import { CustomFieldEntity } from '../../domain/enum';
import { CustomFieldValueRepositoryPort } from '../../domain/interface';

@Injectable()
export class CustomFieldValueRepository implements CustomFieldValueRepositoryPort {
  private readonly scoped: TenantScopedRepository<CustomFieldValue>;

  constructor(
    @InjectRepository(CustomFieldValue) orm: Repository<CustomFieldValue>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  find(
    entityType: CustomFieldEntity,
    entityId: string
  ): Promise<CustomFieldValue | null> {
    return this.scoped.orm.findOne({
      where: this.scoped.scopedWhere({ entityType, entityId }),
    });
  }

  async upsert(
    entityType: CustomFieldEntity,
    entityId: string,
    values: CustomFieldValue['values']
  ): Promise<void> {
    await this.scoped.orm.upsert(
      { tenantId: this.scoped.tenantId(), entityType, entityId, values },
      ['tenantId', 'entityType', 'entityId']
    );
  }

  async moveIfTargetEmpty(
    entityType: CustomFieldEntity,
    fromId: string,
    toId: string
  ): Promise<void> {
    if (await this.find(entityType, toId)) return;
    await this.scoped.orm.update(
      { tenantId: this.scoped.tenantId(), entityType, entityId: fromId },
      { entityId: toId }
    );
  }
}
