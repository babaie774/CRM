import {
  Page,
  PageRequest,
  TenantStorePort,
} from '@modules/base/repository/domain/interface';

import { Product } from '../entity';

export interface ProductListFilter {
  search?: string;
  category?: string;
  isActive?: boolean;
}

export interface ProductRepositoryPort {
  findPage(
    filter: ProductListFilter,
    page: PageRequest
  ): Promise<Page<Product>>;
  findOptions(limit: number): Promise<Product[]>;
  findById(id: string): Promise<Product | null>;
  findByIds(ids: string[]): Promise<Product[]>;
  findBySku(sku: string): Promise<Product | null>;
  create(values: Partial<Product>): Promise<Product>;
  save(product: Product): Promise<Product>;
  softDelete(id: string): Promise<void>;
}

export const PRODUCT_REPOSITORY_TOKEN = Symbol('PRODUCT_REPOSITORY_TOKEN');

/** Price lists and pricing settings (09.03, 09.04): small tables, one store. */
export type CatalogStorePort = TenantStorePort;
export const CATALOG_STORE_PORT = Symbol('CATALOG_STORE_PORT');
