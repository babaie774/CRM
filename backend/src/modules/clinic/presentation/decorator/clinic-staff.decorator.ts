import { PackageKey, RoleType } from '@modules/base/auth/domain/enum';
import {
  RequirePackage,
  Roles,
} from '@modules/base/auth/presentation/decorator';

import { applyDecorators } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

/** Clinic add-on routes; every staff role unless a route narrows it. */
export const ClinicStaff = () =>
  applyDecorators(
    ApiTags('Clinic'),
    RequirePackage(PackageKey.CLINIC),
    Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
  );

/** Narrows one route to managers. */
export const ClinicManagers = () => Roles(RoleType.OWNER, RoleType.MANAGER);
