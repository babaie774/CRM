import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Put } from '@nestjs/common';

import { AI_MESSAGES as M } from '../../domain/constant';
import {
  getAiSettingsEndpoint,
  saveAiSettingsEndpoint,
} from '../../use-case/config';
import {
  AiSettingsResponseDto,
  SaveAiSettingsRequestDto,
} from '../../use-case/dto';
import { AiSettingsService } from '../../use-case/service';
import { AiManagers, AiStaff } from '../decorator';

import { ok, Reply } from './ai-response.util';

@Controller('ai/settings')
@AiStaff()
export class AiSettingsController {
  constructor(private readonly settings: AiSettingsService) {}

  @Get()
  @AiManagers()
  @ApiEndpoint(getAiSettingsEndpoint())
  async get(): Reply<AiSettingsResponseDto> {
    return ok(await this.settings.get(), M.SETTINGS_LOADED);
  }

  @Put()
  @AiManagers()
  @ApiEndpoint(saveAiSettingsEndpoint())
  async save(
    @Body() body: SaveAiSettingsRequestDto
  ): Reply<AiSettingsResponseDto> {
    return ok(await this.settings.save(body), M.SETTINGS_SAVED);
  }
}
