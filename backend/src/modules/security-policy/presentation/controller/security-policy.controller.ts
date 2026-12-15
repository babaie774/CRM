import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SECURITY_POLICY_MESSAGES as M } from '../../domain/constant';
import {
  saveSecurityPolicyEndpoint,
  securityPolicyEndpoint,
} from '../../use-case/config';
import {
  SaveSecurityPolicyRequestDto,
  SecurityPolicyResponseDto,
} from '../../use-case/dto';
import { SecurityPolicyService } from '../../use-case/service';

@ApiTags('Security policy')
@Controller('security/policy')
export class SecurityPolicyController {
  constructor(private readonly policy: SecurityPolicyService) {}

  @Get()
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(securityPolicyEndpoint())
  async find(): One<SecurityPolicyResponseDto> {
    return ok(await this.policy.find(), M.LOADED);
  }

  @Put()
  @Roles(RoleType.OWNER)
  @ApiEndpoint(saveSecurityPolicyEndpoint())
  async save(
    @Body() body: SaveSecurityPolicyRequestDto
  ): One<SecurityPolicyResponseDto> {
    return ok(await this.policy.save(body), M.SAVED);
  }
}
