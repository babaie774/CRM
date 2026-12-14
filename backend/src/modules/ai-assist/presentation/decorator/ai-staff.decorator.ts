import { PackageKey, RoleType } from '@modules/base/auth/domain/enum';
import {
  RequirePackage,
  Roles,
} from '@modules/base/auth/presentation/decorator';

import { applyDecorators } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

/** AI tool routes; every staff role unless a route narrows it. */
export const AiStaff = () =>
  applyDecorators(
    ApiTags('AI tools'),
    RequirePackage(PackageKey.MARKETING),
    Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
  );

export const AiManagers = () => Roles(RoleType.OWNER, RoleType.MANAGER);
