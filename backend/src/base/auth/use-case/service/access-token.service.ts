import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import { Environment } from '@modules/base/core/domain/interface';
import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

import { AccessTokenPayload } from '../../domain/interface';

/** Signs and verifies access tokens. Refresh tokens are opaque (identity module). */
@Injectable()
export class AccessTokenService {
  private readonly secret: string;
  readonly ttlSeconds: number;
  /** Lifetime of a login session's refresh token. */
  readonly refreshTtlSeconds: number;

  constructor(
    private readonly jwt: JwtService,
    config: ConfigService
  ) {
    const auth = config.getOrThrow<Environment>(ENVIRONMENT_CONFIG_KEY).auth;
    this.secret = auth.accessSecret;
    this.ttlSeconds = auth.accessTtlSeconds;
    this.refreshTtlSeconds = auth.refreshTtlSeconds;
  }

  sign(payload: AccessTokenPayload): Promise<string> {
    return this.jwt.signAsync(
      { ...payload },
      { secret: this.secret, expiresIn: this.ttlSeconds }
    );
  }

  async verify(token: string): Promise<AccessTokenPayload> {
    try {
      return await this.jwt.verifyAsync<AccessTokenPayload>(token, {
        secret: this.secret,
      });
    } catch {
      throw AppException.unauthorized();
    }
  }
}
