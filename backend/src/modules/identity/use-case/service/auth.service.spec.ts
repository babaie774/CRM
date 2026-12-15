import { createHash } from 'node:crypto';

import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { PackageKey, RoleType } from '@modules/base/auth/domain/enum';
import { AccessTokenService } from '@modules/base/auth/use-case/service';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { TenantLookupPort } from '@modules/tenant/use-case/port';

import { AuthSession, User } from '../../domain/entity';
import {
  PlatformStaffRepositoryPort,
  SessionRepositoryPort,
  SupportAccessRepositoryPort,
  UserRepositoryPort,
} from '../../domain/interface';

import { AuthService } from './auth.service';
import { PasswordService } from './password.service';

const TENANT = {
  tenantId: 'tenant-a',
  name: 'Navid',
  isActive: true,
  packages: [PackageKey.CORE],
};
const CLIENT = { userAgent: 'jest', ipAddress: '127.0.0.1' };
const sha256 = (value: string) =>
  createHash('sha256').update(value).digest('hex');

const user = (values: Partial<User> = {}): User =>
  Object.assign(new User(), {
    id: 'user-1',
    tenantId: TENANT.tenantId,
    fullName: 'Owner',
    phone: '09120000000',
    role: RoleType.OWNER,
    isActive: true,
    passwordHash: 'hash',
    ...values,
  });

function setup() {
  const users = {
    findForLogin: jest.fn().mockResolvedValue(user()),
    findForSession: jest.fn().mockResolvedValue(user()),
    markLoggedIn: jest.fn(),
  };
  const staff = { findForLogin: jest.fn(), findById: jest.fn() };
  const sessions = {
    create: jest.fn().mockResolvedValue({ id: 'session-1' }),
    findActive: jest.fn(),
    rotate: jest.fn(),
    revoke: jest.fn().mockResolvedValue(true),
  };
  const tenants = {
    findAccessBySlug: jest.fn().mockResolvedValue(TENANT),
    findAccessById: jest.fn().mockResolvedValue(TENANT),
  };
  const passwords = { verify: jest.fn().mockResolvedValue(true) };
  const tokens = {
    sign: jest.fn().mockResolvedValue('access-token'),
    ttlSeconds: 900,
    refreshTtlSeconds: 86_400,
  };
  const audit = { recordEvent: jest.fn() };
  const service = new AuthService(
    users as unknown as UserRepositoryPort,
    staff as unknown as PlatformStaffRepositoryPort,
    sessions as unknown as SessionRepositoryPort,
    {} as SupportAccessRepositoryPort,
    tenants as unknown as TenantLookupPort,
    passwords as unknown as PasswordService,
    tokens as unknown as AccessTokenService,
    audit as unknown as AuditService
  );
  return { service, users, sessions, tenants, passwords, tokens, audit };
}

const login = { tenantSlug: ' Navid ', phone: '09120000000', password: 'x' };

describe('AuthService', () => {
  it('signs a tenant user in with their tenant and packages in the token', async () => {
    const t = setup();
    const issued = await t.service.login(login, CLIENT);

    expect(t.tenants.findAccessBySlug).toHaveBeenCalledWith('navid');
    expect(t.users.findForLogin).toHaveBeenCalledWith(
      'tenant-a',
      '09120000000'
    );
    expect(t.tokens.sign).toHaveBeenCalledWith(
      expect.objectContaining({
        tenantId: 'tenant-a',
        packages: [PackageKey.CORE],
      })
    );
    expect(issued.refreshToken.startsWith('session-1.')).toBe(true);
    expect(issued.profile.isPlatformStaff).toBe(false);
  });

  it('stores only a hash of the refresh secret', async () => {
    const t = setup();
    const issued = await t.service.login(login, CLIENT);
    const secret = issued.refreshToken.split('.')[1];

    expect(t.sessions.create).toHaveBeenCalledWith(
      expect.objectContaining({ refreshTokenHash: sha256(secret) })
    );
  });

  it.each([
    ['a wrong password', () => ({ isPasswordValid: false, found: user() })],
    [
      'an inactive user',
      () => ({ isPasswordValid: true, found: user({ isActive: false }) }),
    ],
    ['an unknown phone', () => ({ isPasswordValid: true, found: null })],
  ])('refuses %s with the same 401 and logs it', async (_case, make) => {
    const t = setup();
    const { isPasswordValid, found } = make();
    t.passwords.verify.mockResolvedValue(isPasswordValid);
    t.users.findForLogin.mockResolvedValue(found);

    await expect(t.service.login(login, CLIENT)).rejects.toMatchObject({
      statusCode: AppException.unauthorized().statusCode,
    });
    expect(t.audit.recordEvent).toHaveBeenCalledWith(
      expect.objectContaining({ action: AuditAction.LOGIN_FAILED })
    );
    expect(t.sessions.create).not.toHaveBeenCalled();
  });

  it('refuses a suspended business with 403', async () => {
    const t = setup();
    t.tenants.findAccessBySlug.mockResolvedValue({
      ...TENANT,
      isActive: false,
    });

    await expect(t.service.login(login, CLIENT)).rejects.toMatchObject({
      statusCode: AppException.forbidden().statusCode,
    });
  });

  it('rotates the refresh secret on refresh', async () => {
    const t = setup();
    const session = Object.assign(new AuthSession(), {
      id: 'session-1',
      subjectId: 'user-1',
      tenantId: 'tenant-a',
      supportAccessId: null,
      refreshTokenHash: sha256('old-secret'),
      expiresAt: new Date(Date.now() + 60_000),
    });
    t.sessions.findActive.mockResolvedValue(session);

    const issued = await t.service.refresh('session-1.old-secret');
    const [, nextSecret] = issued.refreshToken.split('.');

    expect(nextSecret).not.toBe('old-secret');
    expect(t.sessions.rotate).toHaveBeenCalledWith(
      'session-1',
      sha256(nextSecret),
      expect.any(Date)
    );
  });

  it.each([undefined, 'session-1', 'session-1.wrong-secret'])(
    'refuses the refresh token %p',
    async token => {
      const t = setup();
      t.sessions.findActive.mockResolvedValue(
        Object.assign(new AuthSession(), {
          id: 'session-1',
          refreshTokenHash: sha256('right-secret'),
        })
      );

      await expect(t.service.refresh(token)).rejects.toMatchObject({
        statusCode: AppException.unauthorized().statusCode,
      });
      expect(t.sessions.rotate).not.toHaveBeenCalled();
    }
  );

  it('revokes the session on logout and logs it', async () => {
    const t = setup();
    t.sessions.findActive.mockResolvedValue({
      id: 'session-1',
      subjectId: 'user-1',
      tenantId: 'tenant-a',
    });

    await t.service.logout('session-1.secret');

    expect(t.sessions.revoke).toHaveBeenCalledWith('session-1', 'user-1');
    expect(t.audit.recordEvent).toHaveBeenCalledWith(
      expect.objectContaining({ action: AuditAction.LOGOUT })
    );
  });

  it('answers 404 when a user revokes a session that is not theirs', async () => {
    const t = setup();
    t.sessions.revoke.mockResolvedValue(false);

    await expect(
      t.service.revokeSession('user-1', 'other')
    ).rejects.toMatchObject({
      statusCode: AppException.notFound().statusCode,
    });
  });
});
