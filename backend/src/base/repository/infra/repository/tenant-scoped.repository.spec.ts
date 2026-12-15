import { RoleType } from '@modules/base/auth/domain/enum';
import { RequestActor } from '@modules/base/request-context/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Repository } from 'typeorm';

import { TenantOwnedEntity } from '../../domain/entity';

import { TenantScopedRepository } from './tenant-scoped.repository';

class Note extends TenantOwnedEntity {
  ownerUserId!: string;
}

const TENANT_A = '11111111-1111-4111-8111-111111111111';
const TENANT_B = '22222222-2222-4222-8222-222222222222';
const USER = '33333333-3333-4333-8333-333333333333';

const contextFor = (actor: RequestActor): RequestContextService =>
  ({
    getActor: () => actor,
    getTenantId: () => actor.tenantId ?? '',
  }) as unknown as RequestContextService;

const makeOrm = () => ({
  findOne: jest.fn().mockResolvedValue(null),
  save: jest.fn(async (entity: Note) => entity),
});

describe('TenantScopedRepository (multi-tenancy.mdc)', () => {
  const owner: RequestActor = {
    userId: USER,
    tenantId: TENANT_A,
    role: RoleType.OWNER,
    packages: [],
  };
  const agent: RequestActor = { ...owner, role: RoleType.AGENT };

  it('always adds the tenant of the session to the filter', () => {
    const repository = new TenantScopedRepository(
      makeOrm() as unknown as Repository<Note>,
      contextFor(owner),
      { ownerField: 'ownerUserId' }
    );
    expect(repository.scopedWhere({ id: 'x' })).toEqual({
      id: 'x',
      tenantId: TENANT_A,
    });
  });

  it('a tenant id sent by the caller cannot replace the session tenant', () => {
    const repository = new TenantScopedRepository(
      makeOrm() as unknown as Repository<Note>,
      contextFor(owner)
    );
    expect(repository.scopedWhere({ tenantId: TENANT_B })).toEqual({
      tenantId: TENANT_A,
    });
  });

  it('limits AGENT users to their own rows (12.03)', () => {
    const repository = new TenantScopedRepository(
      makeOrm() as unknown as Repository<Note>,
      contextFor(agent),
      { ownerField: 'ownerUserId' }
    );
    expect(repository.scopedWhere()).toEqual({
      tenantId: TENANT_A,
      ownerUserId: USER,
    });
  });

  it('looks rows up by id inside the tenant only', async () => {
    const orm = makeOrm();
    const repository = new TenantScopedRepository(
      orm as unknown as Repository<Note>,
      contextFor(owner)
    );
    await repository.findById('row-id');
    expect(orm.findOne).toHaveBeenCalledWith({
      where: { id: 'row-id', tenantId: TENANT_A },
    });
  });

  it('refuses to save a row of another tenant', () => {
    const orm = makeOrm();
    const repository = new TenantScopedRepository(
      orm as unknown as Repository<Note>,
      contextFor(owner)
    );
    const foreign = Object.assign(new Note(), { tenantId: TENANT_B });
    expect(() => repository.save(foreign)).toThrow();
    expect(orm.save).not.toHaveBeenCalled();
  });
});
