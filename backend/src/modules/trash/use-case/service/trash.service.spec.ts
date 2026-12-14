import { PackageKey } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { TrashProvider } from '@modules/base/trash/domain/interface';
import { TrashRegistryService } from '@modules/base/trash/use-case/service';

import { TRASH_MESSAGES, TRASH_RETENTION_DAYS } from '../../domain/constant';
import { TrashListQueryRequestDto } from '../dto';

import { TrashService } from './trash.service';

const MS_IN_DAY = 86_400_000;
const PACKAGES = [PackageKey.CORE];
const DELETED_AT = new Date('2026-12-01T00:00:00.000Z');

function setup() {
  const provider = {
    type: 'contact',
    list: jest.fn().mockResolvedValue({
      items: [
        {
          type: 'contact',
          id: 'c-1',
          title: 'Ali',
          subtitle: null,
          deletedAt: DELETED_AT,
        },
      ],
      total: 1,
    }),
    restore: jest.fn().mockResolvedValue(true),
  } as unknown as TrashProvider & { restore: jest.Mock };
  const registry = {
    allowed: jest.fn().mockReturnValue([provider]),
    find: jest.fn((type: string) =>
      type === provider.type ? provider : undefined
    ),
  };
  const context = { getActor: () => ({ packages: PACKAGES }) };
  const service = new TrashService(
    registry as unknown as TrashRegistryService,
    context as unknown as RequestContextService
  );
  return { service, provider, registry };
}

const query = (type: string) =>
  Object.assign(new TrashListQueryRequestDto(), { type, page: 1, limit: 20 });

describe('TrashService', () => {
  it('shows only the types the organization has packages for', async () => {
    const t = setup();
    await expect(t.service.types()).resolves.toEqual([
      { type: 'contact', count: 1 },
    ]);
    expect(t.registry.allowed).toHaveBeenCalledWith(PACKAGES);
  });

  it('lists items with the date they will be purged', async () => {
    const t = setup();
    const page = await t.service.list(query('contact'));
    expect(page.items[0].purgeAt).toBe(
      new Date(
        DELETED_AT.getTime() + TRASH_RETENTION_DAYS * MS_IN_DAY
      ).toISOString()
    );
  });

  it('refuses a type that is unknown or outside the packages', async () => {
    const t = setup();
    await expect(t.service.list(query('clinic_visit'))).rejects.toMatchObject({
      statusCode: AppException.badRequest().statusCode,
      message: TRASH_MESSAGES.UNKNOWN_TYPE,
    });
  });

  it('returns 404 when nothing was restored', async () => {
    const t = setup();
    t.provider.restore.mockResolvedValue(false);
    await expect(t.service.restore('contact', 'x')).rejects.toMatchObject({
      statusCode: AppException.notFound().statusCode,
      message: TRASH_MESSAGES.NOT_FOUND,
    });
  });
});
