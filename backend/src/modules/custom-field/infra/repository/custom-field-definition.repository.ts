import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CustomFieldDefinition } from '../../domain/entity';
import { CustomFieldEntity } from '../../domain/enum';
import { CustomFieldDefinitionRepositoryPort } from '../../domain/interface';

@Injectable()
export class CustomFieldDefinitionRepository implements CustomFieldDefinitionRepositoryPort {
  private readonly scoped: TenantScopedRepository<CustomFieldDefinition>;

  constructor(
    @InjectRepository(CustomFieldDefinition)
    orm: Repository<CustomFieldDefinition>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findForEntity(
    entityType: CustomFieldEntity,
    shouldIncludeArchived: boolean
  ): Promise<CustomFieldDefinition[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere(
        shouldIncludeArchived
          ? { entityType }
          : { entityType, isArchived: false }
      ),
      order: { section: 'ASC', sortOrder: 'ASC', createdAt: 'ASC' },
    });
  }

  countForEntity(entityType: CustomFieldEntity): Promise<number> {
    return this.scoped.orm.count({
      where: this.scoped.scopedWhere({ entityType }),
    });
  }

  findByKey(
    entityType: CustomFieldEntity,
    key: string
  ): Promise<CustomFieldDefinition | null> {
    return this.scoped.orm.findOne({
      where: this.scoped.scopedWhere({ entityType, key }),
    });
  }

  findById(id: string): Promise<CustomFieldDefinition | null> {
    return this.scoped.findById(id);
  }

  create(
    values: Partial<CustomFieldDefinition>
  ): Promise<CustomFieldDefinition> {
    return this.scoped.create(values);
  }

  save(definition: CustomFieldDefinition): Promise<CustomFieldDefinition> {
    return this.scoped.save(definition);
  }

  async saveMany(definitions: CustomFieldDefinition[]): Promise<void> {
    const tenantId = this.scoped.tenantId();
    await this.scoped.orm.save(
      definitions.filter(definition => definition.tenantId === tenantId)
    );
  }
}
