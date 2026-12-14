import { SetMetadata } from '@nestjs/common';

import {
  ACCESS_ACTION_KEY,
  ACCESS_SECTION_KEY,
  IS_PUBLIC_ROUTE_KEY,
  ROUTE_DEPLOYMENT_KEY,
  ROUTE_PACKAGE_KEY,
  ROUTE_ROLES_KEY,
} from '../../domain/constant';
import {
  AccessAction,
  AccessSection,
  PackageKey,
  RoleType,
} from '../../domain/enum';

/** The route needs no login (login, refresh, health). */
export const Public = (): MethodDecorator & ClassDecorator =>
  SetMetadata(IS_PUBLIC_ROUTE_KEY, true);

/** Only these roles may call the route. Without it, any logged-in user may. */
export const Roles = (...roles: RoleType[]): MethodDecorator & ClassDecorator =>
  SetMetadata(ROUTE_ROLES_KEY, roles);

/** Every route of an add-on module carries this (multi-tenancy.mdc). */
export const RequirePackage = (
  packageKey: PackageKey
): MethodDecorator & ClassDecorator =>
  SetMetadata(ROUTE_PACKAGE_KEY, packageKey);

/**
 * The matrix section a controller belongs to (12.13). A user with a custom
 * role needs the right for the route's action in this section.
 */
export const AccessArea = (
  section: AccessSection
): MethodDecorator & ClassDecorator => SetMetadata(ACCESS_SECTION_KEY, section);

/** Names the action when the HTTP method alone does not (export, or a POST that only reads). */
export const AccessDoes = (
  action: AccessAction
): MethodDecorator & ClassDecorator => SetMetadata(ACCESS_ACTION_KEY, action);

/** The vendor panel and subscription billing exist only in the cloud (23.14). */
export const CloudOnly = (): MethodDecorator & ClassDecorator =>
  SetMetadata(ROUTE_DEPLOYMENT_KEY, 'cloud');

/** License and module files exist only on a customer's own server (23.12). */
export const OnPremOnly = (): MethodDecorator & ClassDecorator =>
  SetMetadata(ROUTE_DEPLOYMENT_KEY, 'onprem');
