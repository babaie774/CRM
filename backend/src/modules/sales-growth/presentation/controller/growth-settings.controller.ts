import { PackageKey, RoleType } from '@modules/base/auth/domain/enum';
import {
  RequirePackage,
  Roles,
} from '@modules/base/auth/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SALES_GROWTH_MESSAGES } from '../../domain/constant';
import {
  getGrowthSettingsEndpoint,
  saveGrowthSettingsEndpoint,
} from '../../use-case/config';
import {
  GrowthSettingsResponseDto,
  SaveGrowthSettingsRequestDto,
} from '../../use-case/dto';
import { GrowthSettingsService } from '../../use-case/service';

@ApiTags('Sales growth')
@Controller('sales-growth/settings')
@RequirePackage(PackageKey.MARKETING)
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class GrowthSettingsController {
  constructor(private readonly settings: GrowthSettingsService) {}

  @Get()
  @ApiEndpoint(getGrowthSettingsEndpoint())
  async get(): Promise<UnifiedGetResponse<GrowthSettingsResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.settings.get(),
      message: SALES_GROWTH_MESSAGES.SETTINGS_LOADED,
    });
  }

  @Put()
  @ApiEndpoint(saveGrowthSettingsEndpoint())
  async save(
    @Body() body: SaveGrowthSettingsRequestDto
  ): Promise<UnifiedGetResponse<GrowthSettingsResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.settings.save(body),
      message: SALES_GROWTH_MESSAGES.SETTINGS_SAVED,
    });
  }
}
