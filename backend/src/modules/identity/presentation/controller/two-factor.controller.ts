import { TENANT_ROLES } from '@modules/base/auth/domain/constant';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { IDENTITY_MESSAGES as M } from '../../domain/constant';
import {
  twoFactorDisableEndpoint,
  twoFactorEnableEndpoint,
  twoFactorSetupEndpoint,
  twoFactorStatusEndpoint,
} from '../../use-case/config';
import {
  TwoFactorCodeRequestDto,
  TwoFactorDisableRequestDto,
  TwoFactorSetupResponseDto,
  TwoFactorStatusResponseDto,
} from '../../use-case/dto';
import { TwoFactorService } from '../../use-case/service';

@ApiTags('Auth')
@Controller('auth/two-factor')
@Roles(...TENANT_ROLES)
export class TwoFactorController {
  constructor(private readonly twoFactor: TwoFactorService) {}

  @Get()
  @ApiEndpoint(twoFactorStatusEndpoint())
  async status(): One<TwoFactorStatusResponseDto> {
    return ok(await this.twoFactor.status(), M.TWO_FACTOR_LOADED);
  }

  @Post('setup')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(twoFactorSetupEndpoint())
  async setup(): One<TwoFactorSetupResponseDto> {
    return ok(await this.twoFactor.setup(), M.TWO_FACTOR_SETUP_READY);
  }

  @Post('enable')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(twoFactorEnableEndpoint())
  async enable(@Body() body: TwoFactorCodeRequestDto): One<null> {
    await this.twoFactor.enable(body);
    return ok(null, M.TWO_FACTOR_ENABLED);
  }

  @Post('disable')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(twoFactorDisableEndpoint())
  async disable(@Body() body: TwoFactorDisableRequestDto): One<null> {
    await this.twoFactor.disable(body);
    return ok(null, M.TWO_FACTOR_DISABLED);
  }
}
