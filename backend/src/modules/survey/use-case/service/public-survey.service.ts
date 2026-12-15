import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { SURVEY_MESSAGES as M } from '../../domain/constant';
import { SurveyRequest } from '../../domain/entity';
import {
  PUBLIC_SURVEY_REPOSITORY_TOKEN,
  PublicSurveyRepositoryPort,
} from '../../domain/interface';
import { PublicSurveyResponseDto, SurveyAnswerRequestDto } from '../dto';

/** The page behind /s/{token}: a customer scores 1 to 5 without logging in (20.11). */
@Injectable()
export class PublicSurveyService {
  constructor(
    @Inject(PUBLIC_SURVEY_REPOSITORY_TOKEN)
    private readonly surveys: PublicSurveyRepositoryPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort
  ) {}

  async get(token: string): Promise<PublicSurveyResponseDto> {
    const request = await this.find(token);
    const tenant = await this.tenants.findAccessById(request.tenantId);
    return {
      businessName: tenant?.name ?? '',
      trigger: request.trigger,
      isAnswered: Boolean(request.answeredAt),
      score: request.score,
    };
  }

  async answer(
    token: string,
    input: SurveyAnswerRequestDto
  ): Promise<PublicSurveyResponseDto> {
    const request = await this.find(token);
    const isSaved = await this.surveys.saveAnswer(request.id, {
      score: input.score,
      comment: input.comment?.trim() || null,
      answeredAt: new Date(),
    });
    if (!isSaved) throw AppException.conflict(M.ALREADY_ANSWERED);
    return this.get(token);
  }

  private async find(token: string): Promise<SurveyRequest> {
    const request = await this.surveys.findByToken(token);
    if (!request) throw AppException.notFound(M.NOT_FOUND);
    return request;
  }
}
