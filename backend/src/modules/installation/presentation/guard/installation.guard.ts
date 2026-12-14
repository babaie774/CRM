import { ROUTE_DEPLOYMENT_KEY } from '@modules/base/auth/domain/constant';
import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { FastifyRequest } from 'fastify';

import {
  INSTALLATION_MESSAGES as M,
  LICENSE_FREE_PATH_PREFIXES,
} from '../../domain/constant';
import { LicenseService } from '../../use-case/service';

/**
 * Global guard (23.12–23.14): a route marked for the other kind of
 * installation does not exist here (404), and on a customer's own server
 * nothing but sign-in and the license page answers without a valid license.
 */
@Injectable()
export class InstallationGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly license: LicenseService
  ) {}

  async canActivate(execution: ExecutionContext): Promise<boolean> {
    const only = this.reflector.getAllAndOverride<string | undefined>(
      ROUTE_DEPLOYMENT_KEY,
      [execution.getHandler(), execution.getClass()]
    );
    if (only && only !== this.license.mode) throw AppException.notFound();
    if (this.license.mode === 'cloud') return true;
    const { url } = execution.switchToHttp().getRequest<FastifyRequest>();
    if (LICENSE_FREE_PATH_PREFIXES.some(prefix => url.startsWith(prefix))) {
      return true;
    }
    if (await this.license.isUsable()) return true;
    throw AppException.licenseRequired(M.LICENSE_REQUIRED);
  }
}
