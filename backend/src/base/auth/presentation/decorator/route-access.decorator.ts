import { SetMetadata } from '@nestjs/common';

import {
  IS_PUBLIC_ROUTE_KEY,
  ROUTE_PACKAGE_KEY,
  ROUTE_ROLES_KEY,
} from '../../domain/constant';
import { PackageKey, RoleType } from '../../domain/enum';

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
