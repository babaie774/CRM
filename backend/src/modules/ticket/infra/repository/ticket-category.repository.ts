import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { TicketCategory } from '../../domain/entity';
import { TicketCategoryRepositoryPort } from '../../domain/interface';

@Injectable()
export class TicketCategoryRepository implements TicketCategoryRepositoryPort {
  private readonly scoped: TenantScopedRepository<TicketCategory>;

  constructor(
    @InjectRepository(TicketCategory) orm: Repository<TicketCategory>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findAll(shouldIncludeInactive: boolean): Promise<TicketCategory[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere(
        shouldIncludeInactive ? {} : { isActive: true }
      ),
      order: { name: 'ASC' },
    });
  }

  findById(id: string): Promise<TicketCategory | null> {
    return this.scoped.findById(id);
  }

  findByName(name: string): Promise<TicketCategory | null> {
    return this.scoped.orm.findOne({
      where: this.scoped.scopedWhere({ name }),
    });
  }

  async findNames(ids: string[]): Promise<Map<string, string>> {
    const unique = [...new Set(ids.filter(Boolean))];
    if (!unique.length) return new Map();
    const rows = await this.scoped.orm.find({
      where: this.scoped.scopedWhere({ id: In(unique) }),
      withDeleted: true,
      select: { id: true, name: true },
    });
    return new Map(rows.map(row => [row.id, row.name]));
  }

  create(values: Partial<TicketCategory>): Promise<TicketCategory> {
    return this.scoped.create(values);
  }

  save(category: TicketCategory): Promise<TicketCategory> {
    return this.scoped.save(category);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }
}
