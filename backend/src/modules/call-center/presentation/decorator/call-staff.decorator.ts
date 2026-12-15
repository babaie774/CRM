import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';

import { applyDecorators } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

/** Call center routes: core, every staff role unless a route narrows it. */
export const CallStaff = () =>
  applyDecorators(
    ApiTags('Call center'),
    Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
  );
