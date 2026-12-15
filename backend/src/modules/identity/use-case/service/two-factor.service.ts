import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  SECURITY_POLICY_PORT,
  SecurityPolicyPort,
} from '@modules/security-policy';

import { Inject, Injectable } from '@nestjs/common';

import { IDENTITY_MESSAGES as M, TOTP_ISSUER } from '../../domain/constant';
import {
  USER_REPOSITORY_TOKEN,
  UserRepositoryPort,
} from '../../domain/interface';
import { newTotpSecret, otpauthUrl } from '../../domain/util';
import {
  TwoFactorCodeRequestDto,
  TwoFactorDisableRequestDto,
  TwoFactorSetupResponseDto,
  TwoFactorStatusResponseDto,
} from '../dto';

import { PasswordService } from './password.service';

/** Two-step sign-in with an authenticator app, per user (12.09). */
@Injectable()
export class TwoFactorService {
  constructor(
    @Inject(USER_REPOSITORY_TOKEN) private readonly users: UserRepositoryPort,
    @Inject(SECURITY_POLICY_PORT) private readonly policy: SecurityPolicyPort,
    private readonly passwords: PasswordService,
    private readonly context: RequestContextService
  ) {}

  async status(): Promise<TwoFactorStatusResponseDto> {
    const user = await this.currentUser();
    return {
      isEnabled: user.isTwoFactorEnabled,
      isRequired: await this.isRequired(),
    };
  }

  /** New secret, not active until a code from the app is confirmed. */
  async setup(): Promise<TwoFactorSetupResponseDto> {
    const user = await this.currentUser();
    if (user.isTwoFactorEnabled) {
      throw AppException.conflict(M.TWO_FACTOR_ENABLED);
    }
    const secret = newTotpSecret();
    await this.users.saveTwoFactor(user.id, {
      twoFactorSecret: secret,
      isTwoFactorEnabled: false,
    });
    return { secret, otpauthUrl: otpauthUrl(secret, user.phone, TOTP_ISSUER) };
  }

  async enable(input: TwoFactorCodeRequestDto): Promise<void> {
    const user = await this.currentUser();
    const secret = await this.users.findTwoFactorSecret(user.id);
    if (!secret) throw AppException.badRequest(M.TWO_FACTOR_NOT_SET_UP);
    if (!this.passwords.verifyOneTimeCode(secret, input.code)) {
      throw AppException.badRequest(M.TWO_FACTOR_CODE_WRONG);
    }
    await this.users.saveTwoFactor(user.id, {
      twoFactorSecret: secret,
      isTwoFactorEnabled: true,
    });
  }

  async disable(input: TwoFactorDisableRequestDto): Promise<void> {
    const user = await this.currentUser();
    if (await this.isRequired()) {
      throw AppException.forbidden(M.TWO_FACTOR_DISABLE_BLOCKED);
    }
    const hash = await this.users.findPasswordHash(user.id);
    if (!(await this.passwords.verify(input.password, hash))) {
      throw AppException.badRequest(M.WRONG_CURRENT_PASSWORD);
    }
    await this.users.saveTwoFactor(user.id, {
      twoFactorSecret: null,
      isTwoFactorEnabled: false,
    });
  }

  private async isRequired(): Promise<boolean> {
    const { role } = this.context.getActor();
    return (
      TENANT_WIDE_ROLES.includes(role) &&
      (await this.policy.isTwoFactorRequiredForManagers())
    );
  }

  private async currentUser() {
    const user = await this.users.findById(this.context.getUserId());
    if (!user) throw AppException.notFound(M.USER_NOT_FOUND);
    return user;
  }
}
