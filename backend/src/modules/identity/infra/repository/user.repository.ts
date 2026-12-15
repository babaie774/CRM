import { RoleType } from '@modules/base/auth/domain/enum';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, ILike, In, IsNull, Repository } from 'typeorm';

import { User } from '../../domain/entity';
import { UserListFilter, UserRepositoryPort } from '../../domain/interface';

@Injectable()
export class UserRepository implements UserRepositoryPort {
  private readonly scoped: TenantScopedRepository<User>;

  constructor(
    @InjectRepository(User) private readonly orm: Repository<User>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findById(id: string): Promise<User | null> {
    return this.scoped.findById(id);
  }

  findPage(filter: UserListFilter, page: PageRequest): Promise<Page<User>> {
    const base: FindOptionsWhere<User> = {};
    if (filter.teamId) base.teamId = filter.teamId;
    if (filter.isActive !== undefined) base.isActive = filter.isActive;
    const where = filter.search
      ? [
          { ...base, fullName: ILike(`%${filter.search}%`) },
          { ...base, phone: ILike(`%${filter.search}%`) },
        ]
      : base;
    return this.scoped.findPage(where, page, { fullName: 'ASC' });
  }

  findOptions(limit: number): Promise<User[]> {
    return this.orm.find({
      where: this.scoped.scopedWhere({ isActive: true }),
      order: { fullName: 'ASC' },
      take: limit,
    });
  }

  findByIds(ids: string[]): Promise<User[]> {
    if (!ids.length) return Promise.resolve([]);
    return this.orm.find({ where: this.scoped.scopedWhere({ id: In(ids) }) });
  }

  findByPhone(phone: string): Promise<User | null> {
    return this.orm.findOne({ where: this.scoped.scopedWhere({ phone }) });
  }

  async findActiveIdsByRoles(roles: RoleType[]): Promise<string[]> {
    const users = await this.orm.find({
      select: { id: true },
      where: this.scoped.scopedWhere({ isActive: true, role: In(roles) }),
    });
    return users.map(user => user.id);
  }

  async findIdsByTeam(teamId: string): Promise<string[]> {
    const users = await this.orm.find({
      select: { id: true },
      where: this.scoped.scopedWhere({ teamId }),
    });
    return users.map(user => user.id);
  }

  create(values: Partial<User>): Promise<User> {
    return this.scoped.create(values);
  }

  save(user: User): Promise<User> {
    return this.scoped.save(user);
  }

  async findPasswordHash(id: string): Promise<string | null> {
    const user = await this.orm
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.id = :id AND user.tenantId = :tenantId', {
        id,
        tenantId: this.scoped.tenantId(),
      })
      .getOne();
    return user?.passwordHash ?? null;
  }

  async updatePasswordHash(id: string, hash: string): Promise<void> {
    await this.orm.update(this.scoped.scopedWhere({ id }), {
      passwordHash: hash,
    });
  }

  async findTwoFactorSecret(id: string): Promise<string | null> {
    const user = await this.orm
      .createQueryBuilder('user')
      .addSelect('user.twoFactorSecret')
      .where('user.id = :id AND user.tenantId = :tenantId', {
        id,
        tenantId: this.scoped.tenantId(),
      })
      .getOne();
    return user?.twoFactorSecret ?? null;
  }

  async saveTwoFactor(
    id: string,
    values: { twoFactorSecret: string | null; isTwoFactorEnabled: boolean }
  ): Promise<void> {
    await this.orm.update(this.scoped.scopedWhere({ id }), values);
  }

  findForLogin(tenantId: string, phone: string): Promise<User | null> {
    return this.orm
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .addSelect('user.twoFactorSecret')
      .where('user.tenantId = :tenantId AND user.phone = :phone', {
        tenantId,
        phone,
      })
      .getOne();
  }

  findForSession(tenantId: string, userId: string): Promise<User | null> {
    return this.orm.findOne({
      where: { tenantId, id: userId, deletedAt: IsNull() },
    });
  }

  async markLoggedIn(userId: string): Promise<void> {
    await this.orm.update({ id: userId }, { lastLoginAt: new Date() });
  }

  createInTenant(tenantId: string, values: Partial<User>): Promise<User> {
    return this.orm.save(this.orm.create({ ...values, tenantId }));
  }

  countActiveInTenant(tenantId: string): Promise<number> {
    return this.orm.count({ where: { tenantId, isActive: true } });
  }

  async existsPhoneInTenant(tenantId: string, phone: string): Promise<boolean> {
    return (await this.orm.count({ where: { tenantId, phone } })) > 0;
  }
}
