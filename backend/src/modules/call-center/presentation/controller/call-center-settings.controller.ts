import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Post, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CALL_CENTER_MESSAGES } from '../../domain/constant';
import {
  getCallSettingsEndpoint,
  rotateCallTokenEndpoint,
  saveCallSettingsEndpoint,
} from '../../use-case/config';
import {
  CallCenterSettingsResponseDto,
  SaveCallCenterSettingsRequestDto,
} from '../../use-case/dto';
import { CallCenterSettingsService } from '../../use-case/service';

@ApiTags('Call center')
@Controller('call-center/settings')
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class CallCenterSettingsController {
  constructor(private readonly settings: CallCenterSettingsService) {}

  @Get()
  @ApiEndpoint(getCallSettingsEndpoint())
  async get(): Promise<UnifiedGetResponse<CallCenterSettingsResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.settings.get(),
      message: CALL_CENTER_MESSAGES.SETTINGS_LOADED,
    });
  }

  @Put()
  @ApiEndpoint(saveCallSettingsEndpoint())
  async save(
    @Body() body: SaveCallCenterSettingsRequestDto
  ): Promise<UnifiedGetResponse<CallCenterSettingsResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.settings.save(body),
      message: CALL_CENTER_MESSAGES.SETTINGS_SAVED,
    });
  }

  @Post('rotate-token')
  @ApiEndpoint(rotateCallTokenEndpoint())
  async rotate(): Promise<UnifiedGetResponse<CallCenterSettingsResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.settings.rotateToken(),
      message: CALL_CENTER_MESSAGES.TOKEN_ROTATED,
    });
  }
}
