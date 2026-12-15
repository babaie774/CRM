import { Public } from '@modules/base/auth/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SURVEY_MESSAGES as M } from '../../domain/constant';
import {
  answerSurveyEndpoint,
  publicSurveyEndpoint,
} from '../../use-case/config';
import {
  PublicSurveyResponseDto,
  SurveyAnswerRequestDto,
} from '../../use-case/dto';
import { PublicSurveyService } from '../../use-case/service';

/** The page behind /s/{token} (20.11). */
@ApiTags('Satisfaction survey (public)')
@Controller('public/surveys')
@Public()
export class PublicSurveyController {
  constructor(private readonly surveys: PublicSurveyService) {}

  @Get(':token')
  @ApiEndpoint(publicSurveyEndpoint())
  async get(@Param('token') token: string): One<PublicSurveyResponseDto> {
    return ok(await this.surveys.get(token), M.PUBLIC_LOADED);
  }

  @Post(':token')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(answerSurveyEndpoint())
  async answer(
    @Param('token') token: string,
    @Body() body: SurveyAnswerRequestDto
  ): One<PublicSurveyResponseDto> {
    return ok(await this.surveys.answer(token, body), M.ANSWER_SAVED);
  }
}
