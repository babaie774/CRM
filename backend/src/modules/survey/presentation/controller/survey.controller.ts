import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { Many, ok, One, okPage } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Put, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SURVEY_MESSAGES as M } from '../../domain/constant';
import {
  saveSurveySettingsEndpoint,
  surveyAnswersEndpoint,
  surveySettingsEndpoint,
  surveySummaryEndpoint,
} from '../../use-case/config';
import {
  SaveSurveySettingsRequestDto,
  SurveyAnswerListQueryRequestDto,
  SurveyAnswerResponseDto,
  SurveySettingsResponseDto,
  SurveySummaryQueryRequestDto,
  SurveySummaryResponseDto,
} from '../../use-case/dto';
import { SurveyService } from '../../use-case/service';

@ApiTags('Satisfaction survey')
@Controller('surveys')
@Roles(...TENANT_WIDE_ROLES)
export class SurveyController {
  constructor(private readonly surveys: SurveyService) {}

  @Get('settings')
  @ApiEndpoint(surveySettingsEndpoint())
  async settings(): One<SurveySettingsResponseDto> {
    return ok(await this.surveys.settings(), M.SETTINGS_LOADED);
  }

  @Put('settings')
  @ApiEndpoint(saveSurveySettingsEndpoint())
  async saveSettings(
    @Body() body: SaveSurveySettingsRequestDto
  ): One<SurveySettingsResponseDto> {
    return ok(await this.surveys.saveSettings(body), M.SETTINGS_SAVED);
  }

  @Get('summary')
  @ApiEndpoint(surveySummaryEndpoint())
  async summary(
    @Query() query: SurveySummaryQueryRequestDto
  ): One<SurveySummaryResponseDto> {
    return ok(await this.surveys.summary(query.days), M.SUMMARY_LOADED);
  }

  @Get('answers')
  @ApiEndpoint(surveyAnswersEndpoint())
  async answers(
    @Query() query: SurveyAnswerListQueryRequestDto
  ): Many<SurveyAnswerResponseDto> {
    return okPage(await this.surveys.answers(query), M.LIST_LOADED);
  }
}
