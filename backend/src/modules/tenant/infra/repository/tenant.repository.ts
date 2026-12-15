import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';

import { Tenant } from '../../domain/entity';
import { TenantRepositoryPort } from '../../domain/interface';

/** Platform table: only platform staff routes and the login flow use it. */
@Injectable()
export class TenantRepository implements TenantRepositoryPort {
  constructor(
    @InjectRepository(Tenant) private readonly orm: Repository<Tenant>
  ) {}

  findById(id: string): Promise<Tenant | null> {
    return this.orm.findOne({ where: { id } });
  }

  findBySlug(slug: string): Promise<Tenant | null> {
    return this.orm.findOne({ where: { slug } });
  }

  async findPage(
    search: string | undefined,
    page: PageRequest
  ): Promise<Page<Tenant>> {
    const where = search
      ? [{ name: ILike(`%${search}%`) }, { slug: ILike(`%${search}%`) }]
      : {};
    const [items, total] = await this.orm.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page.page - 1) * page.limit,
      take: page.limit,
    });
    return { items, total, page: page.page, limit: page.limit };
  }

  count(): Promise<number> {
    return this.orm.count();
  }

  save(tenant: Partial<Tenant>): Promise<Tenant> {
    return this.orm.save(this.orm.create(tenant));
  }
}
