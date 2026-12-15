import { PackageKey } from '@modules/base/auth/domain/enum';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { EntityTrashProvider } from '@modules/base/trash/infra/provider';
import { TrashRegistryService } from '@modules/base/trash/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Product } from '../../domain/entity';

/** Deleted products and services (12.12). */
@Injectable()
export class ProductTrashProvider extends EntityTrashProvider<Product> {
  readonly type = 'product';
  readonly packageKey = PackageKey.CORE;

  constructor(
    registry: TrashRegistryService,
    @InjectRepository(Product) orm: Repository<Product>,
    context: RequestContextService
  ) {
    super(registry, orm, context);
  }

  protected toItem(row: Product): { title: string; subtitle: string | null } {
    return { title: row.name, subtitle: row.sku };
  }
}
