import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  ACCESS_MESSAGES as M,
  ORG_UNIT_MAX,
  ORG_UNIT_MAX_DEPTH,
} from '../../domain/constant';
import { OrgUnit, OrgUnitMember } from '../../domain/entity';
import { ACCESS_STORE_PORT, AccessStorePort } from '../../domain/interface';
import { depthOf, makesLoop, unitsUnder } from '../../domain/util';
import { OrgUnitResponseDto, SaveOrgUnitRequestDto } from '../dto';
import { OrgUnitDirectoryPort } from '../port';

import { AccessResolverService } from './access-resolver.service';
import { CustomRoleService } from './custom-role.service';

/** Branches and units as a tree, and who works in each (16.03). */
@Injectable()
export class OrgUnitService implements OrgUnitDirectoryPort {
  constructor(
    @Inject(ACCESS_STORE_PORT) private readonly store: AccessStorePort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly roles: CustomRoleService,
    private readonly resolver: AccessResolverService,
    private readonly context: RequestContextService
  ) {}

  async tree(): Promise<OrgUnitResponseDto[]> {
    const [units, members] = await Promise.all([
      this.store.of(OrgUnit).findAll({}, { name: 'ASC' }),
      this.store.of(OrgUnitMember).findAll({}),
    ]);
    return units.map(unit =>
      OrgUnitResponseDto.fromEntity(
        unit,
        members.filter(item => item.unitId === unit.id).map(item => item.userId)
      )
    );
  }

  async save(
    id: string | null,
    input: SaveOrgUnitRequestDto
  ): Promise<OrgUnitResponseDto> {
    this.roles.checkManager();
    const units = await this.store.of(OrgUnit).findAll({});
    const parentId = input.parentId ?? null;
    if (parentId && !units.some(unit => unit.id === parentId)) {
      throw AppException.notFound(M.UNIT_NOT_FOUND);
    }
    const depth = depthOf(units, parentId);
    const isLoop = id ? makesLoop(units, id, parentId) : false;
    if (depth === null || depth >= ORG_UNIT_MAX_DEPTH || isLoop) {
      throw AppException.badRequest(M.UNIT_PARENT_INVALID);
    }
    const values = { name: input.name.trim(), kind: input.kind, parentId };
    let unit: OrgUnit;
    if (id) {
      const current = units.find(item => item.id === id);
      if (!current) throw AppException.notFound(M.UNIT_NOT_FOUND);
      unit = await this.store.of(OrgUnit).save(Object.assign(current, values));
    } else {
      if (units.length >= ORG_UNIT_MAX) {
        throw AppException.badRequest(M.UNIT_LIMIT);
      }
      unit = await this.store.of(OrgUnit).create(values);
    }
    this.resolver.forget(this.context.getTenantId());
    return OrgUnitResponseDto.fromEntity(unit, await this.memberIds(unit.id));
  }

  async remove(id: string): Promise<void> {
    this.roles.checkManager();
    await this.getById(id);
    if (await this.store.of(OrgUnit).count({ parentId: id })) {
      throw AppException.conflict(M.UNIT_HAS_CHILDREN);
    }
    await this.replaceMembers(id, []);
    await this.store.of(OrgUnit).softDelete(id);
    this.resolver.forget(this.context.getTenantId());
  }

  async setMembers(id: string, userIds: string[]): Promise<OrgUnitResponseDto> {
    this.roles.checkManager();
    const unit = await this.getById(id);
    const unique = Array.from(new Set(userIds));
    for (const userId of unique) {
      if (!(await this.users.isActiveMember(userId))) {
        throw AppException.badRequest(M.USER_INVALID);
      }
    }
    await this.replaceMembers(id, unique);
    this.resolver.forget(this.context.getTenantId());
    return OrgUnitResponseDto.fromEntity(unit, unique);
  }

  /** Users of these units and every unit under them (report filters). */
  async userIdsUnder(unitId: string): Promise<string[]> {
    const units = await this.store.of(OrgUnit).findAll({});
    const under = unitsUnder(units, [unitId]);
    const members = await this.store.of(OrgUnitMember).findAll({});
    return Array.from(
      new Set(
        members
          .filter(item => under.includes(item.unitId))
          .map(item => item.userId)
      )
    );
  }

  private async replaceMembers(
    unitId: string,
    userIds: string[]
  ): Promise<void> {
    const members = this.store.of(OrgUnitMember);
    const current = await members.findAll({ unitId });
    for (const item of current) {
      if (!userIds.includes(item.userId)) await members.softDelete(item.id);
    }
    const kept = new Set(current.map(item => item.userId));
    for (const userId of userIds) {
      if (!kept.has(userId)) await members.create({ unitId, userId });
    }
  }

  private async memberIds(unitId: string): Promise<string[]> {
    const members = await this.store.of(OrgUnitMember).findAll({ unitId });
    return members.map(item => item.userId);
  }

  private async getById(id: string): Promise<OrgUnit> {
    const unit = await this.store.of(OrgUnit).findById(id);
    if (!unit) throw AppException.notFound(M.UNIT_NOT_FOUND);
    return unit;
  }
}
