import { PackageKey } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import {
  TENANT_DEFAULT_MAX_USERS,
  TENANT_MESSAGES,
} from '../../domain/constant';
import { Tenant } from '../../domain/entity';
import { TenantStatus } from '../../domain/enum';
import {
  TENANT_REPOSITORY_TOKEN,
  TenantRepositoryPort,
} from '../../domain/interface';
import {
  CreateTenantRequestDto,
  TenantListQueryRequestDto,
  UpdateTenantRequestDto,
} from '../dto';
import { TenantAccessInfo, TenantLookupPort } from '../port';

const withCore = (packages: PackageKey[]): PackageKey[] =>
  Array.from(new Set([PackageKey.CORE, ...packages]));

const toAccessInfo = (tenant: Tenant): TenantAccessInfo => {
  const isExpired =
    tenant.subscriptionEndsAt !== null &&
    new Date(tenant.subscriptionEndsAt).getTime() < Date.now();
  return {
    tenantId: tenant.id,
    name: tenant.name,
    packages: tenant.packages,
    maxUsers: tenant.maxUsers,
    isActive: tenant.status === TenantStatus.ACTIVE && !isExpired,
  };
};

@Injectable()
export class TenantService implements TenantLookupPort {
  constructor(
    @Inject(TENANT_REPOSITORY_TOKEN)
    private readonly tenants: TenantRepositoryPort,
    private readonly context: RequestContextService
  ) {}

  async create(input: CreateTenantRequestDto): Promise<Tenant> {
    if (await this.tenants.findBySlug(input.slug)) {
      throw AppException.conflict(TENANT_MESSAGES.SLUG_TAKEN);
    }
    return this.tenants.save({
      name: input.name,
      slug: input.slug,
      packages: withCore(input.packages),
      maxUsers: input.maxUsers ?? TENANT_DEFAULT_MAX_USERS,
      contactPhone: input.contactPhone ?? null,
      subscriptionEndsAt: input.subscriptionEndsAt ?? null,
    });
  }

  async update(id: string, input: UpdateTenantRequestDto): Promise<Tenant> {
    const tenant = await this.getById(id);
    return this.tenants.save({
      ...tenant,
      ...input,
      packages: input.packages ? withCore(input.packages) : tenant.packages,
    });
  }

  findPage(query: TenantListQueryRequestDto): Promise<Page<Tenant>> {
    return this.tenants.findPage(query.search, query.toPageRequest());
  }

  async getById(id: string): Promise<Tenant> {
    const tenant = await this.tenants.findById(id);
    if (!tenant) {
      throw AppException.notFound(TENANT_MESSAGES.NOT_FOUND);
    }
    return tenant;
  }

  getCurrent(): Promise<Tenant> {
    return this.getById(this.context.getTenantId());
  }

  async findAccessBySlug(slug: string): Promise<TenantAccessInfo | null> {
    const tenant = await this.tenants.findBySlug(slug);
    return tenant ? toAccessInfo(tenant) : null;
  }

  async findAccessById(tenantId: string): Promise<TenantAccessInfo | null> {
    const tenant = await this.tenants.findById(tenantId);
    return tenant ? toAccessInfo(tenant) : null;
  }
}
