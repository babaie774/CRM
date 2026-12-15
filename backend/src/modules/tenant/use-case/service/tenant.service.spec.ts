import { PackageKey } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import {
  TENANT_DEFAULT_MAX_USERS,
  TENANT_MESSAGES,
} from '../../domain/constant';
import { Tenant } from '../../domain/entity';
import { TenantStatus } from '../../domain/enum';
import { TenantRepositoryPort } from '../../domain/interface';
import { CreateTenantRequestDto } from '../dto';

import { TenantService } from './tenant.service';

const DAY_MS = 86_400_000;

const tenant = (values: Partial<Tenant> = {}): Tenant =>
  Object.assign(new Tenant(), {
    id: 'tenant-a',
    name: 'Navid',
    slug: 'navid',
    status: TenantStatus.ACTIVE,
    packages: [PackageKey.CORE],
    maxUsers: TENANT_DEFAULT_MAX_USERS,
    subscriptionEndsAt: null,
    contactPhone: null,
    ...values,
  });

function setup() {
  const tenants = {
    findBySlug: jest.fn().mockResolvedValue(null),
    findById: jest.fn().mockResolvedValue(tenant()),
    save: jest.fn(async (row: Partial<Tenant>) => tenant(row)),
  };
  const context = { getTenantId: () => 'tenant-a' };
  const service = new TenantService(
    tenants as unknown as TenantRepositoryPort,
    context as unknown as RequestContextService
  );
  return { service, tenants };
}

describe('TenantService', () => {
  it('always keeps the core package and the default user cap', async () => {
    const t = setup();
    await t.service.create(
      Object.assign(new CreateTenantRequestDto(), {
        name: 'Navid',
        slug: 'navid',
        packages: [PackageKey.MARKETING, PackageKey.CORE],
      })
    );
    expect(t.tenants.save).toHaveBeenCalledWith(
      expect.objectContaining({
        packages: [PackageKey.CORE, PackageKey.MARKETING],
        maxUsers: TENANT_DEFAULT_MAX_USERS,
      })
    );
  });

  it('refuses a taken address', async () => {
    const t = setup();
    t.tenants.findBySlug.mockResolvedValue(tenant());
    await expect(
      t.service.createTenant({ slug: 'navid', packages: [] } as never)
    ).rejects.toMatchObject({
      statusCode: AppException.conflict().statusCode,
      message: TENANT_MESSAGES.SLUG_TAKEN,
    });
  });

  it.each([
    ['active and paid up', {}, true],
    ['suspended', { status: TenantStatus.SUSPENDED }, false],
    [
      'past its access date',
      { subscriptionEndsAt: new Date(Date.now() - DAY_MS).toISOString() },
      false,
    ],
  ])(
    'reports access for an organization %s',
    async (_case, values, isActive) => {
      const t = setup();
      t.tenants.findBySlug.mockResolvedValue(tenant(values as Partial<Tenant>));
      await expect(t.service.findAccessBySlug('navid')).resolves.toMatchObject({
        tenantId: 'tenant-a',
        isActive,
      });
    }
  );

  it('reads the current organization from the session, never from input', async () => {
    const t = setup();
    await t.service.getCurrent();
    expect(t.tenants.findById).toHaveBeenCalledWith('tenant-a');
  });

  it('returns 404 for an unknown organization', async () => {
    const t = setup();
    t.tenants.findById.mockResolvedValue(null);
    await expect(
      t.service.setAccess('x', TenantStatus.SUSPENDED, null)
    ).rejects.toMatchObject({ statusCode: AppException.notFound().statusCode });
    expect(t.tenants.save).not.toHaveBeenCalled();
  });
});
