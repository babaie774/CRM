import { RoleType } from '@modules/base/auth/domain/enum';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { AuthSession, PlatformStaff, Team, User } from '../entity';

export interface UserListFilter {
  search?: string;
  teamId?: string;
  isActive?: boolean;
}

/** Tenant users. Every method is scoped to the request tenant, except the login lookups. */
export interface UserRepositoryPort {
  findById(id: string): Promise<User | null>;
  findPage(filter: UserListFilter, page: PageRequest): Promise<Page<User>>;
  findOptions(limit: number): Promise<User[]>;
  findByIds(ids: string[]): Promise<User[]>;
  findByPhone(phone: string): Promise<User | null>;
  findActiveIdsByRoles(roles: RoleType[]): Promise<string[]>;
  create(values: Partial<User>): Promise<User>;
  save(user: User): Promise<User>;
  findPasswordHash(id: string): Promise<string | null>;
  updatePasswordHash(id: string, hash: string): Promise<void>;
  /** Login only: no request tenant exists yet. */
  findForLogin(tenantId: string, phone: string): Promise<User | null>;
  /** Refresh only: the session names the user and its tenant. */
  findForSession(tenantId: string, userId: string): Promise<User | null>;
  markLoggedIn(userId: string): Promise<void>;
  /** Support route: create the first user of another tenant. */
  createInTenant(tenantId: string, values: Partial<User>): Promise<User>;
  countActiveInTenant(tenantId: string): Promise<number>;
  existsPhoneInTenant(tenantId: string, phone: string): Promise<boolean>;
}

export const USER_REPOSITORY_TOKEN = Symbol('USER_REPOSITORY_TOKEN');

export interface PlatformStaffRepositoryPort {
  findForLogin(phone: string): Promise<PlatformStaff | null>;
  findById(id: string): Promise<PlatformStaff | null>;
  create(values: Partial<PlatformStaff>): Promise<PlatformStaff>;
  markLoggedIn(id: string): Promise<void>;
}

export const PLATFORM_STAFF_REPOSITORY_TOKEN = Symbol(
  'PLATFORM_STAFF_REPOSITORY_TOKEN'
);

export interface TeamRepositoryPort {
  findAll(): Promise<Team[]>;
  findById(id: string): Promise<Team | null>;
  findByName(name: string): Promise<Team | null>;
  create(values: Partial<Team>): Promise<Team>;
  save(team: Team): Promise<Team>;
  softDelete(id: string): Promise<void>;
}

export const TEAM_REPOSITORY_TOKEN = Symbol('TEAM_REPOSITORY_TOKEN');

export interface SessionRepositoryPort {
  create(values: Partial<AuthSession>): Promise<AuthSession>;
  findActive(id: string): Promise<AuthSession | null>;
  findActiveForSubject(subjectId: string): Promise<AuthSession[]>;
  rotate(id: string, refreshTokenHash: string, expiresAt: Date): Promise<void>;
  revoke(id: string, subjectId: string): Promise<boolean>;
  revokeAllForSubject(subjectId: string): Promise<void>;
}

export const SESSION_REPOSITORY_TOKEN = Symbol('SESSION_REPOSITORY_TOKEN');
