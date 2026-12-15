import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';

import { Activity } from '../../domain/entity';
import {
  ActivityListFilter,
  ActivityRepositoryPort,
} from '../../domain/interface';

@Injectable()
export class ActivityRepository implements ActivityRepositoryPort {
  private readonly scoped: TenantScopedRepository<Activity>;

  constructor(
    @InjectRepository(Activity) orm: Repository<Activity>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findPage(
    filter: ActivityListFilter,
    page: PageRequest
  ): Promise<Page<Activity>> {
    const where: FindOptionsWhere<Activity> = {};
    if (filter.contactId) where.contactId = filter.contactId;
    if (filter.relatedType) where.relatedType = filter.relatedType;
    if (filter.relatedId) where.relatedId = filter.relatedId;
    if (filter.type) where.type = filter.type;
    return this.scoped.findPage(where, page, { occurredAt: 'DESC' });
  }

  findById(id: string): Promise<Activity | null> {
    return this.scoped.findById(id);
  }

  create(values: Partial<Activity>): Promise<Activity> {
    return this.scoped.create(values);
  }

  save(activity: Activity): Promise<Activity> {
    return this.scoped.save(activity);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }

  moveContact(fromId: string, toId: string): Promise<void> {
    return this.scoped.moveContact(fromId, toId);
  }
}
