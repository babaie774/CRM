import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { RoleType } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  AUDIT_ENTITY_USER,
  IDENTITY_MESSAGES,
  USER_OPTIONS_LIMIT,
} from '../../domain/constant';
import { User } from '../../domain/entity';
import {
  SESSION_REPOSITORY_TOKEN,
  SessionRepositoryPort,
  USER_REPOSITORY_TOKEN,
  UserRepositoryPort,
} from '../../domain/interface';
import {
  ChangePasswordRequestDto,
  CreateTenantUserSupportRequestDto,
  CreateUserRequestDto,
  UpdateUserRequestDto,
  UserListQueryRequestDto,
  UserOptionResponseDto,
} from '../dto';
import {
  NewTenantOwnerInput,
  TenantOwnerSetupPort,
  UserDirectoryPort,
} from '../port';

import { PasswordService } from './password.service';

@Injectable()
export class UserService implements UserDirectoryPort, TenantOwnerSetupPort {
  constructor(
    @Inject(USER_REPOSITORY_TOKEN) private readonly users: UserRepositoryPort,
    @Inject(SESSION_REPOSITORY_TOKEN)
    private readonly sessions: SessionRepositoryPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    private readonly passwords: PasswordService,
    private readonly context: RequestContextService,
    private readonly audit: AuditService
  ) {}

  findPage(query: UserListQueryRequestDto): Promise<Page<User>> {
    return this.users.findPage(
      { search: query.search, teamId: query.teamId, isActive: query.isActive },
      query.toPageRequest()
    );
  }

  async findOptions(): Promise<UserOptionResponseDto[]> {
    const users = await this.users.findOptions(USER_OPTIONS_LIMIT);
    return users.map(user => ({
      id: user.id,
      fullName: user.fullName,
      role: user.role,
      teamId: user.teamId,
    }));
  }

  async create(input: CreateUserRequestDto): Promise<User> {
    this.checkOwnerGrant(input.role);
    const tenantId = this.context.getTenantId();
    await this.checkSeatLimit(tenantId);
    if (await this.users.findByPhone(input.phone)) {
      throw AppException.conflict(IDENTITY_MESSAGES.USER_PHONE_TAKEN);
    }
    const user = await this.users.create({
      fullName: input.fullName,
      phone: input.phone,
      email: input.email ?? null,
      role: input.role,
      teamId: input.teamId ?? null,
      passwordHash: await this.passwords.hash(input.password),
    });
    await this.audit.recordEvent({
      entityType: AUDIT_ENTITY_USER,
      entityId: user.id,
      action: AuditAction.CREATE,
    });
    return user;
  }

  /** Platform staff create the first users of a tenant. */
  async createForTenant(
    input: CreateTenantUserSupportRequestDto
  ): Promise<User> {
    await this.checkSeatLimit(input.tenantId);
    if (await this.users.existsPhoneInTenant(input.tenantId, input.phone)) {
      throw AppException.conflict(IDENTITY_MESSAGES.USER_PHONE_TAKEN);
    }
    const user = await this.users.createInTenant(input.tenantId, {
      fullName: input.fullName,
      phone: input.phone,
      email: input.email ?? null,
      role: input.role,
      teamId: null,
      passwordHash: await this.passwords.hash(input.password),
    });
    await this.audit.recordEvent({
      entityType: AUDIT_ENTITY_USER,
      entityId: user.id,
      action: AuditAction.CREATE,
      tenantId: input.tenantId,
    });
    return user;
  }

  async update(id: string, input: UpdateUserRequestDto): Promise<User> {
    const user = await this.getById(id);
    if (input.role) this.checkOwnerGrant(input.role);
    if (input.isActive === false && id === this.context.getUserId()) {
      throw AppException.badRequest(IDENTITY_MESSAGES.CANNOT_DEACTIVATE_SELF);
    }
    const before = { ...user };
    Object.assign(user, input);
    const saved = await this.users.save(user);
    if (input.isActive === false) {
      await this.sessions.revokeAllForSubject(id);
    }
    await this.audit.recordChanges(AUDIT_ENTITY_USER, before, saved);
    return saved;
  }

  async resetPassword(id: string, password: string): Promise<void> {
    await this.getById(id);
    await this.users.updatePasswordHash(
      id,
      await this.passwords.hash(password)
    );
    await this.sessions.revokeAllForSubject(id);
  }

  async changeOwnPassword(input: ChangePasswordRequestDto): Promise<void> {
    const userId = this.context.getUserId();
    const hash = await this.users.findPasswordHash(userId);
    if (!(await this.passwords.verify(input.currentPassword, hash))) {
      throw AppException.badRequest(IDENTITY_MESSAGES.WRONG_CURRENT_PASSWORD);
    }
    await this.users.updatePasswordHash(
      userId,
      await this.passwords.hash(input.newPassword)
    );
  }

  async getById(id: string): Promise<User> {
    const user = await this.users.findById(id);
    if (!user) {
      throw AppException.notFound(IDENTITY_MESSAGES.USER_NOT_FOUND);
    }
    return user;
  }

  async findNames(ids: string[]): Promise<Map<string, string>> {
    const unique = Array.from(new Set(ids.filter(Boolean)));
    const users = await this.users.findByIds(unique);
    return new Map(users.map(user => [user.id, user.fullName]));
  }

  async isActiveMember(userId: string): Promise<boolean> {
    const user = await this.users.findById(userId);
    return Boolean(user?.isActive);
  }

  findManagerIds(): Promise<string[]> {
    return this.users.findActiveIdsByRoles([...TENANT_WIDE_ROLES]);
  }

  async findTeamMateIds(userId: string): Promise<string[]> {
    const user = await this.users.findById(userId);
    if (!user?.teamId) return [userId];
    const mates = await this.users.findIdsByTeam(user.teamId);
    return Array.from(new Set([userId, ...mates]));
  }

  async findRole(userId: string): Promise<RoleType | null> {
    return (await this.users.findById(userId))?.role ?? null;
  }

  async checkPassword(userId: string, password: string): Promise<boolean> {
    return this.passwords.verify(
      password,
      await this.users.findPasswordHash(userId)
    );
  }

  private checkOwnerGrant(role: RoleType): void {
    if (
      role === RoleType.OWNER &&
      this.context.getActor().role !== RoleType.OWNER
    ) {
      throw AppException.forbidden(IDENTITY_MESSAGES.OWNER_ROLE_ONLY_BY_OWNER);
    }
  }

  async createOwner(input: NewTenantOwnerInput): Promise<{ userId: string }> {
    const user = await this.createForTenant({
      tenantId: input.tenantId,
      fullName: input.fullName,
      phone: input.phone,
      password: input.password,
      role: RoleType.OWNER,
    });
    return { userId: user.id };
  }

  private async checkSeatLimit(tenantId: string): Promise<void> {
    const tenant = await this.tenants.findAccessById(tenantId);
    if (!tenant) {
      throw AppException.notFound();
    }
    if ((await this.users.countActiveInTenant(tenantId)) >= tenant.maxUsers) {
      throw AppException.conflict(IDENTITY_MESSAGES.USER_LIMIT_REACHED);
    }
  }
}
