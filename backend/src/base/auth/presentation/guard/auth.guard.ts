import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { FastifyReply, FastifyRequest } from 'fastify';

import {
  ACCESS_ACTION_KEY,
  ACCESS_SECTION_KEY,
  ACCESS_TOKEN_COOKIE,
  ACTION_BY_METHOD,
  API_KEY_HEADER,
  API_KEY_READ_METHODS,
  AUTH_MESSAGES,
  RATE_LIMIT_HEADER,
  RATE_REMAINING_HEADER,
  RATE_RESET_HEADER,
  RETRY_AFTER_HEADER,
  BEARER_PREFIX,
  IS_PUBLIC_ROUTE_KEY,
  ROUTE_PACKAGE_KEY,
  ROUTE_ROLES_KEY,
} from '../../domain/constant';
import {
  AccessAction,
  AccessSection,
  PackageKey,
  RoleType,
} from '../../domain/enum';
import {
  AccessTokenService,
  ActorAccessRegistry,
  ApiKeyRateLimiter,
  ApiKeyVerifierRegistry,
} from '../../use-case/service';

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
    private readonly apiKeys: ApiKeyVerifierRegistry,
    private readonly rateLimiter: ApiKeyRateLimiter,
    private readonly access: ActorAccessRegistry,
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
    const apiKey = request.headers[API_KEY_HEADER];
    if (typeof apiKey === 'string' && apiKey) {
      await this.actAsApiKey(
        apiKey,
        request.method,
        targets,
        execution.switchToHttp().getResponse<FastifyReply>()
      );
      return true;
    }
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
      access: await this.findAccess(
        payload.tenantId,
        payload.sub,
        payload.role
      ),
    });
    this.checkRole(payload.role, targets);
    this.checkPackage(payload.packages, targets);
    this.checkSection(request.method, targets);
    return true;
  }

  /** The owner is never limited by a custom role; others may be (12.13). */
  private async findAccess(
    tenantId: string | null,
    userId: string,
    role: RoleType
  ) {
    if (!tenantId || role === RoleType.OWNER) return undefined;
    return (await this.access.resolve(tenantId, userId)) ?? undefined;
  }

  /** A custom role needs the action's right in the controller's section. */
  private checkSection(method: string, targets: object[]): void {
    const access = this.context.getActor().access;
    const section = this.reflector.getAllAndOverride<AccessSection | undefined>(
      ACCESS_SECTION_KEY,
      targets as never
    );
    if (!access || !section) return;
    const action =
      this.reflector.getAllAndOverride<AccessAction | undefined>(
        ACCESS_ACTION_KEY,
        targets as never
      ) ?? ACTION_BY_METHOD[method];
    if (!action || !access.sections[section]?.actions.includes(action)) {
      throw AppException.forbidden(AUTH_MESSAGES.ACTION_NOT_ALLOWED);
    }
    // A file export cannot drop hidden fields, so a role that hides any gets none (12.05, 12.07).
    if (
      action === AccessAction.EXPORT &&
      access.hiddenFields[section]?.length
    ) {
      throw AppException.forbidden(AUTH_MESSAGES.ACTION_NOT_ALLOWED);
    }
  }

  /** External systems (16.04): a write needs a key with write access. */
  private async actAsApiKey(
    rawKey: string,
    method: string,
    targets: object[],
    reply: FastifyReply
  ): Promise<void> {
    const identity = await this.apiKeys.verify(rawKey);
    if (!identity) {
      throw AppException.unauthorized();
    }
    const rate = this.rateLimiter.take(identity.keyId);
    void reply.header(RATE_LIMIT_HEADER, rate.limit);
    void reply.header(RATE_REMAINING_HEADER, rate.remaining);
    void reply.header(RATE_RESET_HEADER, rate.resetSeconds);
    if (!rate.isAllowed) {
      void reply.header(RETRY_AFTER_HEADER, rate.resetSeconds);
      throw AppException.tooManyRequests(AUTH_MESSAGES.API_KEY_RATE_LIMIT);
    }
    this.checkKeySection(identity.sections, targets);
    if (!identity.canWrite && !API_KEY_READ_METHODS.includes(method)) {
      throw AppException.forbidden(AUTH_MESSAGES.API_KEY_READ_ONLY);
    }
    this.context.setActor({
      userId: identity.userId,
      tenantId: identity.tenantId,
      role: identity.role,
      packages: identity.packages,
      sessionId: `api-key:${identity.keyId}`,
      access: await this.findAccess(
        identity.tenantId,
        identity.userId,
        identity.role
      ),
    });
    this.checkRole(identity.role, targets);
    this.checkPackage(identity.packages, targets);
    this.checkSection(method, targets);
  }

  /** A key limited to some sections reaches only routes of those sections. */
  private checkKeySection(
    sections: AccessSection[] | null,
    targets: object[]
  ): void {
    if (!sections) return;
    const section = this.reflector.getAllAndOverride<AccessSection | undefined>(
      ACCESS_SECTION_KEY,
      targets as never
    );
    if (!section || !sections.includes(section)) {
      throw AppException.forbidden(AUTH_MESSAGES.API_KEY_SECTION);
    }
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
