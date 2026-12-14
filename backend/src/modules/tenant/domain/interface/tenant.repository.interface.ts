import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { Tenant } from '../entity';

export interface TenantRepositoryPort {
  findById(id: string): Promise<Tenant | null>;
  findBySlug(slug: string): Promise<Tenant | null>;
  findPage(
    search: string | undefined,
    page: PageRequest
  ): Promise<Page<Tenant>>;
  count(): Promise<number>;
  save(tenant: Partial<Tenant>): Promise<Tenant>;
}

export const TENANT_REPOSITORY_TOKEN = Symbol('TENANT_REPOSITORY_TOKEN');
