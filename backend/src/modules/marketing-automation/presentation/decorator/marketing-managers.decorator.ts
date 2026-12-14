import { PackageKey, RoleType } from '@modules/base/auth/domain/enum';
import {
  RequirePackage,
  Roles,
} from '@modules/base/auth/presentation/decorator';

import { applyDecorators } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

/** Swagger tag, marketing add-on and OWNER or MANAGER, for every route of the class. */
export const MarketingManagers = (): ClassDecorator =>
  applyDecorators(
    ApiTags('Marketing automation'),
    RequirePackage(PackageKey.MARKETING),
    Roles(RoleType.OWNER, RoleType.MANAGER)
  );
