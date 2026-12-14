import { PackageKey, RoleType } from '@modules/base/auth/domain/enum';
import {
  RequirePackage,
  Roles,
} from '@modules/base/auth/presentation/decorator';

import { applyDecorators } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

/** Education add-on routes; every staff role unless a route narrows it. */
export const EducationStaff = () =>
  applyDecorators(
    ApiTags('Education'),
    RequirePackage(PackageKey.EDUCATION),
    Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
  );

/** Narrows one route to managers. */
export const EducationManagers = () => Roles(RoleType.OWNER, RoleType.MANAGER);
