import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { LOCALIZATION_MESSAGES as M } from '../../domain/constant';
import {
  localeOptionsEndpoint,
  myLocaleEndpoint,
  organizationLocaleEndpoint,
  saveMyLocaleEndpoint,
  saveOrganizationLocaleEndpoint,
} from '../../use-case/config';
import {
  LocaleOptionsResponseDto,
  MyLocaleResponseDto,
  OrganizationLocaleResponseDto,
  SaveMyLocaleRequestDto,
  SaveOrganizationLocaleRequestDto,
} from '../../use-case/dto';
import { LocalizationService } from '../../use-case/service';

@ApiTags('Localization')
@Controller('localization')
export class LocalizationController {
  constructor(private readonly localization: LocalizationService) {}

  @Get('options')
  @ApiEndpoint(localeOptionsEndpoint())
  options(): One<LocaleOptionsResponseDto> {
    return Promise.resolve(ok(this.localization.options(), M.LOADED));
  }

  @Get('organization')
  @ApiEndpoint(organizationLocaleEndpoint())
  async organization(): One<OrganizationLocaleResponseDto> {
    return ok(await this.localization.organization(), M.LOADED);
  }

  @Put('organization')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(saveOrganizationLocaleEndpoint())
  async saveOrganization(
    @Body() body: SaveOrganizationLocaleRequestDto
  ): One<OrganizationLocaleResponseDto> {
    return ok(await this.localization.saveOrganization(body), M.SAVED);
  }

  @Get('me')
  @ApiEndpoint(myLocaleEndpoint())
  async mine(): One<MyLocaleResponseDto> {
    return ok(await this.localization.mine(), M.LOADED);
  }

  @Put('me')
  @ApiEndpoint(saveMyLocaleEndpoint())
  async saveMine(
    @Body() body: SaveMyLocaleRequestDto
  ): One<MyLocaleResponseDto> {
    return ok(await this.localization.saveMine(body), M.SAVED);
  }
}
