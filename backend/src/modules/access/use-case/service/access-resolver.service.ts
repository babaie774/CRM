import { DataScope } from '@modules/base/auth/domain/enum';
import { ActorAccessResolver } from '@modules/base/auth/domain/interface';
import { ActorAccessRegistry } from '@modules/base/auth/use-case/service';
import { anyOf } from '@modules/base/repository/domain/type';
import { ActorAccess } from '@modules/base/request-context/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable, OnModuleInit } from '@nestjs/common';

import { ACCESS_CACHE_MS } from '../../domain/constant';
import {
  CustomRole,
  OrgUnit,
  OrgUnitMember,
  UserCustomRole,
} from '../../domain/entity';
import { ACCESS_STORE_PORT, AccessStorePort } from '../../domain/interface';
import { unitsUnder } from '../../domain/util';

interface Cached {
  value: ActorAccess | null;
  expiresAt: number;
}

/**
 * Turns a user's custom role into the rights the auth guard and the
 * tenant repositories apply (12.13, 16.03). Kept in memory for a short
 * time; any change to roles or units forgets the tenant's entries.
 */
@Injectable()
export class AccessResolverService
  implements ActorAccessResolver, OnModuleInit
{
  private readonly cache = new Map<string, Cached>();

  constructor(
    @Inject(ACCESS_STORE_PORT) private readonly store: AccessStorePort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly context: RequestContextService,
    private readonly registry: ActorAccessRegistry
  ) {}

  onModuleInit(): void {
    this.registry.register(this);
  }

  async resolve(tenantId: string, userId: string): Promise<ActorAccess | null> {
    const key = `${tenantId}:${userId}`;
    const hit = this.cache.get(key);
    if (hit && hit.expiresAt > Date.now()) return hit.value;
    const value = await this.context.runAsTenantSystem(tenantId, () =>
      this.load(userId)
    );
    this.cache.set(key, { value, expiresAt: Date.now() + ACCESS_CACHE_MS });
    return value;
  }

  /** Called after a role, an assignment or a unit changes. */
  forget(tenantId: string): void {
    for (const key of this.cache.keys()) {
      if (key.startsWith(`${tenantId}:`)) this.cache.delete(key);
    }
  }

  private async load(userId: string): Promise<ActorAccess | null> {
    const link = await this.store.of(UserCustomRole).findOne({ userId });
    if (!link) return null;
    const role = await this.store.of(CustomRole).findById(link.roleId);
    if (!role) return null;
    const scopes = Object.values(role.sections).map(item => item?.scope);
    return {
      roleId: role.id,
      sections: role.sections,
      hiddenFields: role.hiddenFields,
      teamUserIds: scopes.includes(DataScope.TEAM)
        ? await this.users.findTeamMateIds(userId)
        : [userId],
      branchUserIds: scopes.includes(DataScope.BRANCH)
        ? await this.branchUserIds(userId)
        : [userId],
    };
  }

  /** Everyone in the user's branches and the units below them. */
  private async branchUserIds(userId: string): Promise<string[]> {
    const mine = await this.store.of(OrgUnitMember).findAll({ userId });
    if (!mine.length) return [userId];
    const units = await this.store.of(OrgUnit).findAll({});
    const under = unitsUnder(
      units,
      mine.map(member => member.unitId)
    );
    const members = await this.store
      .of(OrgUnitMember)
      .findAll({ unitId: anyOf(under) });
    return Array.from(new Set([userId, ...members.map(item => item.userId)]));
  }
}
