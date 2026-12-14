import { BEARER_PREFIX } from '@modules/base/auth/domain/constant';
import { AppException } from '@modules/base/error-monitoring/domain/exception';

import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
} from '@nestjs/common';
import { FastifyRequest } from 'fastify';

import { PORTAL_ACCESS_COOKIE } from '../../domain/constant';
import {
  PORTAL_SESSION_REPOSITORY_TOKEN,
  PortalSessionRepositoryPort,
} from '../../domain/interface';
import {
  PortalContextService,
  PortalTokenService,
} from '../../use-case/service';

/**
 * Portal routes only (they are @Public for the staff guard). Checks the
 * portal token and that its session is still open, so a closed session or
 * a disabled account stops working at once.
 */
@Injectable()
export class PortalAuthGuard implements CanActivate {
  constructor(
    private readonly tokens: PortalTokenService,
    private readonly portal: PortalContextService,
    @Inject(PORTAL_SESSION_REPOSITORY_TOKEN)
    private readonly sessions: PortalSessionRepositoryPort
  ) {}

  async canActivate(execution: ExecutionContext): Promise<boolean> {
    const request = execution.switchToHttp().getRequest<FastifyRequest>();
    const header = request.headers.authorization;
    const token = header?.startsWith(BEARER_PREFIX)
      ? header.slice(BEARER_PREFIX.length)
      : request.cookies?.[PORTAL_ACCESS_COOKIE];
    const payload = token ? await this.tokens.verify(token) : null;
    const session = payload
      ? await this.sessions.findActive(payload.sid)
      : null;
    if (!payload || session?.accountId !== payload.sub) {
      throw AppException.unauthorized();
    }
    this.portal.set({
      accountId: payload.sub,
      tenantId: payload.tenantId,
      contactId: payload.contactId,
      sessionId: payload.sid,
    });
    return true;
  }
}
