import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { FastifyRequest } from 'fastify';

import {
  ACCESS_TOKEN_COOKIE,
  AUTH_MESSAGES,
  BEARER_PREFIX,
  IS_PUBLIC_ROUTE_KEY,
  ROUTE_PACKAGE_KEY,
  ROUTE_ROLES_KEY,
} from '../../domain/constant';
import { PackageKey, RoleType } from '../../domain/enum';
import { AccessTokenService } from '../../use-case/service';

/**
 * Global guard: verifies the access token (cookie or Bearer header), puts
 * the actor into the request context, then checks @Roles and
 * @RequirePackage. Platform staff pass the package check only on their own
 * routes, which never carry @RequirePackage.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokens: AccessTokenService,
    private readonly context: RequestContextService
  ) {}

  async canActivate(execution: ExecutionContext): Promise<boolean> {
    const targets = [execution.getHandler(), execution.getClass()];
    if (
      this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_ROUTE_KEY, targets)
    ) {
      return true;
    }
    const request = execution.switchToHttp().getRequest<FastifyRequest>();
    const token = this.readToken(request);
    if (!token) {
      throw AppException.unauthorized();
    }
    const payload = await this.tokens.verify(token);
    this.context.setActor({
      userId: payload.sub,
      tenantId: payload.tenantId,
      role: payload.role,
      packages: payload.packages,
      sessionId: payload.sessionId,
    });
    this.checkRole(payload.role, targets);
    this.checkPackage(payload.packages, targets);
    return true;
  }

  private readToken(request: FastifyRequest): string | undefined {
    const header = request.headers.authorization;
    if (header?.startsWith(BEARER_PREFIX)) {
      return header.slice(BEARER_PREFIX.length);
    }
    return request.cookies?.[ACCESS_TOKEN_COOKIE];
  }

  private checkRole(role: RoleType, targets: object[]): void {
    const roles = this.reflector.getAllAndOverride<RoleType[] | undefined>(
      ROUTE_ROLES_KEY,
      targets as never
    );
    if (roles && !roles.includes(role)) {
      throw AppException.forbidden(AUTH_MESSAGES.ROLE_NOT_ALLOWED);
    }
  }

  private checkPackage(packages: PackageKey[], targets: object[]): void {
    const required = this.reflector.getAllAndOverride<PackageKey | undefined>(
      ROUTE_PACKAGE_KEY,
      targets as never
    );
    if (required && !packages.includes(required)) {
      throw AppException.forbidden(AUTH_MESSAGES.PACKAGE_NOT_ACTIVE);
    }
  }
}
