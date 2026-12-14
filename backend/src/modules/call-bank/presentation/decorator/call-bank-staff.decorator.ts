import { PackageKey, RoleType } from '@modules/base/auth/domain/enum';
import {
  RequirePackage,
  Roles,
} from '@modules/base/auth/presentation/decorator';

import { applyDecorators } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

/** Call bank routes; every staff role unless a route narrows it. */
export const CallBankStaff = () =>
  applyDecorators(
    ApiTags('Call bank'),
    RequirePackage(PackageKey.MARKETING),
    Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
  );

/** Narrows one route to managers. */
export const CallBankManagers = () => Roles(RoleType.OWNER, RoleType.MANAGER);
