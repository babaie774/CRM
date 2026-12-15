import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, ILike, In, Repository } from 'typeorm';

import { Product } from '../../domain/entity';
import {
  ProductListFilter,
  ProductRepositoryPort,
} from '../../domain/interface';

@Injectable()
export class ProductRepository implements ProductRepositoryPort {
  private readonly scoped: TenantScopedRepository<Product>;

  constructor(
    @InjectRepository(Product) private readonly orm: Repository<Product>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findPage(
    filter: ProductListFilter,
    page: PageRequest
  ): Promise<Page<Product>> {
    const base: FindOptionsWhere<Product> = {};
    if (filter.category) base.category = filter.category;
    if (filter.isActive !== undefined) base.isActive = filter.isActive;
    const where = filter.search
      ? [
          { ...base, name: ILike(`%${filter.search}%`) },
          { ...base, sku: ILike(`%${filter.search}%`) },
        ]
      : base;
    return this.scoped.findPage(where, page, { name: 'ASC' });
  }

  findOptions(limit: number): Promise<Product[]> {
    return this.orm.find({
      where: this.scoped.scopedWhere({ isActive: true }),
      order: { name: 'ASC' },
      take: limit,
    });
  }

  findById(id: string): Promise<Product | null> {
    return this.scoped.findById(id);
  }

  findByIds(ids: string[]): Promise<Product[]> {
    if (!ids.length) return Promise.resolve([]);
    return this.orm.find({ where: this.scoped.scopedWhere({ id: In(ids) }) });
  }

  findBySku(sku: string): Promise<Product | null> {
    return this.orm.findOne({ where: this.scoped.scopedWhere({ sku }) });
  }

  create(values: Partial<Product>): Promise<Product> {
    return this.scoped.create(values);
  }

  save(product: Product): Promise<Product> {
    return this.scoped.save(product);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }
}
