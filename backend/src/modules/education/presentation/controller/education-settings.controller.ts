import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Put } from '@nestjs/common';

import { EDUCATION_MESSAGES } from '../../domain/constant';
import {
  getEducationSettingsEndpoint,
  saveEducationSettingsEndpoint,
} from '../../use-case/config';
import {
  EducationSettingsResponseDto,
  SaveEducationSettingsRequestDto,
} from '../../use-case/dto';
import { EducationSettingsService } from '../../use-case/service';
import { EducationManagers, EducationStaff } from '../decorator';

import { ok } from './education-response.util';

type SettingsResponse = UnifiedGetResponse<EducationSettingsResponseDto>;

@Controller('education/settings')
@EducationStaff()
export class EducationSettingsController {
  constructor(private readonly settings: EducationSettingsService) {}

  @Get()
  @ApiEndpoint(getEducationSettingsEndpoint())
  async get(): Promise<SettingsResponse> {
    return ok(await this.settings.get(), EDUCATION_MESSAGES.SETTINGS_LOADED);
  }

  @Put()
  @EducationManagers()
  @ApiEndpoint(saveEducationSettingsEndpoint())
  async save(
    @Body() body: SaveEducationSettingsRequestDto
  ): Promise<SettingsResponse> {
    return ok(
      await this.settings.save(body),
      EDUCATION_MESSAGES.SETTINGS_SAVED
    );
  }
}
