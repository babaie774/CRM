import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { SavedFilter } from '../../domain/entity';
import { SavedFilterScope } from '../../domain/enum';
import { SavedFilterRepositoryPort } from '../../domain/interface';

@Injectable()
export class SavedFilterRepository implements SavedFilterRepositoryPort {
  private readonly scoped: TenantScopedRepository<SavedFilter>;

  constructor(
    @InjectRepository(SavedFilter) orm: Repository<SavedFilter>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findVisible(scope: SavedFilterScope, userId: string): Promise<SavedFilter[]> {
    return this.scoped.orm.find({
      where: [
        this.scoped.scopedWhere({ scope, ownerUserId: userId }),
        this.scoped.scopedWhere({ scope, isShared: true }),
      ],
      order: { name: 'ASC' },
    });
  }

  countOwned(scope: SavedFilterScope, userId: string): Promise<number> {
    return this.scoped.orm.count({
      where: this.scoped.scopedWhere({ scope, ownerUserId: userId }),
    });
  }

  findOwnedByName(
    scope: SavedFilterScope,
    userId: string,
    name: string
  ): Promise<SavedFilter | null> {
    return this.scoped.orm.findOne({
      where: this.scoped.scopedWhere({ scope, ownerUserId: userId, name }),
    });
  }

  findById(id: string): Promise<SavedFilter | null> {
    return this.scoped.findById(id);
  }

  create(values: Partial<SavedFilter>): Promise<SavedFilter> {
    return this.scoped.create(values);
  }

  save(filter: SavedFilter): Promise<SavedFilter> {
    return this.scoped.save(filter);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }
}
