import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { FINANCE_MESSAGES } from '../../domain/constant';
import {
  getFinanceSettingsEndpoint,
  saveFinanceSettingsEndpoint,
} from '../../use-case/config';
import {
  FinanceSettingsResponseDto,
  SaveFinanceSettingsRequestDto,
} from '../../use-case/dto';
import { FinanceSettingsService } from '../../use-case/service';

@ApiTags('Finance')
@Controller('finance/settings')
export class FinanceSettingsController {
  constructor(private readonly settings: FinanceSettingsService) {}

  @Get()
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(getFinanceSettingsEndpoint())
  async get(): Promise<UnifiedGetResponse<FinanceSettingsResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.settings.get(),
      message: FINANCE_MESSAGES.SETTINGS_LOADED,
    });
  }

  @Put()
  @Roles(RoleType.OWNER)
  @ApiEndpoint(saveFinanceSettingsEndpoint())
  async save(
    @Body() body: SaveFinanceSettingsRequestDto
  ): Promise<UnifiedGetResponse<FinanceSettingsResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.settings.save(body),
      message: FINANCE_MESSAGES.SETTINGS_SAVED,
    });
  }
}
