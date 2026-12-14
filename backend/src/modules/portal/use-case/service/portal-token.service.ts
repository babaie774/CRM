import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import { Environment } from '@modules/base/core/domain/interface';

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

import {
  PORTAL_ACCESS_TTL_SECONDS,
  PORTAL_SIGNING_LABEL,
} from '../../domain/constant';
import { PortalTokenPayload } from '../../domain/interface';
import { derivePortalSecret } from '../../domain/util';

/** Access tokens of the customer portal; the staff guard can never accept them. */
@Injectable()
export class PortalTokenService {
  private readonly secret: string;

  constructor(
    private readonly jwt: JwtService,
    config: ConfigService
  ) {
    this.secret = derivePortalSecret(
      config.getOrThrow<Environment>(ENVIRONMENT_CONFIG_KEY).auth.accessSecret,
      PORTAL_SIGNING_LABEL
    );
  }

  sign(payload: PortalTokenPayload): Promise<string> {
    return this.jwt.signAsync(
      { ...payload },
      { secret: this.secret, expiresIn: PORTAL_ACCESS_TTL_SECONDS }
    );
  }

  /** null when the token is invalid or expired. */
  async verify(token: string): Promise<PortalTokenPayload | null> {
    try {
      return await this.jwt.verifyAsync<PortalTokenPayload>(token, {
        secret: this.secret,
      });
    } catch {
      return null;
    }
  }
}
