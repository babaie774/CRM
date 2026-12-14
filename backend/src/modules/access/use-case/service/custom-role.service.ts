import {
  ACCESS_ACTIONS,
  ACCESS_SECTIONS,
  CUSTOM_ROLE_BASES,
  HIDEABLE_FIELDS,
  ROLE_PRESETS,
} from '@modules/base/auth/domain/constant';
import {
  AccessAction,
  AccessSection,
  DataScope,
  RoleType,
} from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { SectionAccess } from '@modules/base/request-context/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  ACCESS_MESSAGES as M,
  CUSTOM_ROLE_MAX,
  PRESET_NAMES,
} from '../../domain/constant';
import { CustomRole, UserCustomRole } from '../../domain/entity';
import { ACCESS_STORE_PORT, AccessStorePort } from '../../domain/interface';
import {
  AccessOptionsResponseDto,
  CustomRoleResponseDto,
  RoleAssignmentResponseDto,
  SaveCustomRoleRequestDto,
} from '../dto';

import { AccessResolverService } from './access-resolver.service';

const SCOPES = Object.values(DataScope);

/** Roles the organization defines, and who works with which (12.01, 12.13). */
@Injectable()
export class CustomRoleService {
  constructor(
    @Inject(ACCESS_STORE_PORT) private readonly store: AccessStorePort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly resolver: AccessResolverService,
    private readonly context: RequestContextService
  ) {}

  options(): AccessOptionsResponseDto {
    return {
      sections: [...ACCESS_SECTIONS],
      actions: [...ACCESS_ACTIONS],
      scopes: SCOPES,
      hideableFields: HIDEABLE_FIELDS,
      presets: ROLE_PRESETS.map(preset => ({
        ...preset,
        name: PRESET_NAMES[preset.key] ?? preset.key,
      })),
    };
  }

  async list(): Promise<CustomRoleResponseDto[]> {
    const [roles, links] = await Promise.all([
      this.store.of(CustomRole).findAll({}, { name: 'ASC' }),
      this.store.of(UserCustomRole).findAll({}),
    ]);
    return roles.map(role =>
      CustomRoleResponseDto.fromEntity(
        role,
        links.filter(link => link.roleId === role.id).length
      )
    );
  }

  async save(
    id: string | null,
    input: SaveCustomRoleRequestDto
  ): Promise<CustomRoleResponseDto> {
    this.checkManager();
    const values = this.validated(input);
    const roles = this.store.of(CustomRole);
    const same = await roles.findOne({ name: values.name });
    if (same && same.id !== id) throw AppException.conflict(M.ROLE_NAME_TAKEN);
    let role: CustomRole;
    if (id) {
      role = Object.assign(await this.getById(id), values);
      role = await roles.save(role);
    } else {
      if ((await roles.count({})) >= CUSTOM_ROLE_MAX) {
        throw AppException.badRequest(M.ROLE_LIMIT);
      }
      role = await roles.create(values);
    }
    this.resolver.forget(this.context.getTenantId());
    const users = await this.store
      .of(UserCustomRole)
      .count({ roleId: role.id });
    return CustomRoleResponseDto.fromEntity(role, users);
  }

  async remove(id: string): Promise<void> {
    this.checkManager();
    await this.getById(id);
    if (await this.store.of(UserCustomRole).count({ roleId: id })) {
      throw AppException.conflict(M.ROLE_IN_USE);
    }
    await this.store.of(CustomRole).softDelete(id);
    this.resolver.forget(this.context.getTenantId());
  }

  async assignments(): Promise<RoleAssignmentResponseDto[]> {
    const links = await this.store.of(UserCustomRole).findAll({});
    return links.map(link => ({ userId: link.userId, roleId: link.roleId }));
  }

  /** Gives a user a custom role, or (null) takes it back. */
  async assign(userId: string, roleId: string | null): Promise<void> {
    this.checkManager();
    if (!(await this.users.isActiveMember(userId))) {
      throw AppException.badRequest(M.USER_INVALID);
    }
    if ((await this.users.findRole(userId)) === RoleType.OWNER) {
      throw AppException.badRequest(M.OWNER_FIXED);
    }
    if (roleId) await this.getById(roleId);
    const links = this.store.of(UserCustomRole);
    const current = await links.findOne({ userId });
    if (current && roleId) {
      current.roleId = roleId;
      await links.save(current);
    } else if (current) {
      await links.softDelete(current.id);
    } else if (roleId) {
      await links.create({ userId, roleId });
    }
    this.resolver.forget(this.context.getTenantId());
  }

  /**
   * Only the owner, or a manager without a custom role, changes roles, so
   * a limited role can never widen itself.
   */
  checkManager(): void {
    const actor = this.context.getActor();
    const isFull =
      actor.role === RoleType.OWNER ||
      (actor.role === RoleType.MANAGER && !actor.access);
    if (!isFull) throw AppException.forbidden(M.ONLY_FULL_MANAGERS);
  }

  private async getById(id: string): Promise<CustomRole> {
    const role = await this.store.of(CustomRole).findById(id);
    if (!role) throw AppException.notFound(M.ROLE_NOT_FOUND);
    return role;
  }

  private validated(input: SaveCustomRoleRequestDto): Partial<CustomRole> {
    if (!CUSTOM_ROLE_BASES.includes(input.baseRole)) {
      throw AppException.badRequest(M.ROLE_BASE_INVALID);
    }
    const sections: Partial<Record<AccessSection, SectionAccess>> = {};
    for (const [key, value] of Object.entries(input.sections ?? {})) {
      const section = key as AccessSection;
      if (!ACCESS_SECTIONS.includes(section) || !this.isSectionValid(value)) {
        throw AppException.badRequest();
      }
      const actions = Array.from(new Set(value.actions));
      if (actions.length) sections[section] = { actions, scope: value.scope };
    }
    const hiddenFields: Partial<Record<AccessSection, string[]>> = {};
    for (const [key, fields] of Object.entries(input.hiddenFields ?? {})) {
      const section = key as AccessSection;
      const allowed = HIDEABLE_FIELDS[section] ?? [];
      if (!Array.isArray(fields) || fields.some(f => !allowed.includes(f))) {
        throw AppException.badRequest(M.ROLE_FIELD_INVALID);
      }
      if (fields.length) hiddenFields[section] = Array.from(new Set(fields));
    }
    return {
      name: input.name.trim(),
      description: input.description?.trim() || null,
      baseRole: input.baseRole,
      sections,
      hiddenFields,
    };
  }

  private isSectionValid(value: unknown): value is SectionAccess {
    if (typeof value !== 'object' || value === null) return false;
    const item = value as Partial<SectionAccess>;
    return (
      Array.isArray(item.actions) &&
      item.actions.every(action =>
        ACCESS_ACTIONS.includes(action as AccessAction)
      ) &&
      SCOPES.includes(item.scope as DataScope)
    );
  }
}
