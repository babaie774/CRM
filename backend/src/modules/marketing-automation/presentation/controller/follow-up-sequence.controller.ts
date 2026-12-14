import { IdParam } from '@modules/base/core/presentation/decorator';
import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';
import {
  UnifiedGetResponse,
  UnifiedPaginatedResponse,
} from '@modules/base/response/domain/interface';
import {
  GetResponseFactory,
  PaginatedResponseFactory,
} from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  Query,
} from '@nestjs/common';

import { MARKETING_AUTOMATION_MESSAGES } from '../../domain/constant';
import {
  deleteSequenceEndpoint,
  enrollEndpoint,
  listEnrollmentsEndpoint,
  listSequencesEndpoint,
  saveSequenceEndpoint,
  stopEnrollmentEndpoint,
} from '../../use-case/config';
import {
  EnrollContactsRequestDto,
  EnrollmentResponseDto,
  EnrollResultResponseDto,
  SaveSequenceRequestDto,
  SequenceResponseDto,
} from '../../use-case/dto';
import { EnrollmentService, SequenceService } from '../../use-case/service';
import { MarketingManagers } from '../decorator';

type SequenceResponse = Promise<UnifiedGetResponse<SequenceResponseDto>>;

@Controller('follow-up-sequences')
@MarketingManagers()
export class FollowUpSequenceController {
  constructor(
    private readonly sequences: SequenceService,
    private readonly enrollments: EnrollmentService
  ) {}

  @Get()
  @ApiEndpoint(listSequencesEndpoint())
  async list(): Promise<UnifiedGetResponse<SequenceResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.sequences.list(),
      message: MARKETING_AUTOMATION_MESSAGES.SEQUENCES_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(saveSequenceEndpoint())
  async create(@Body() body: SaveSequenceRequestDto): SequenceResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.sequences.create(body),
      message: MARKETING_AUTOMATION_MESSAGES.SEQUENCE_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @ApiEndpoint(saveSequenceEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveSequenceRequestDto
  ): SequenceResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.sequences.update(id, body),
      message: MARKETING_AUTOMATION_MESSAGES.SEQUENCE_SAVED,
    });
  }

  @Delete(':id')
  @ApiEndpoint(deleteSequenceEndpoint())
  async remove(@IdParam() id: string): Promise<UnifiedGetResponse<null>> {
    await this.sequences.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: MARKETING_AUTOMATION_MESSAGES.SEQUENCE_DELETED,
    });
  }

  @Get(':id/enrollments')
  @ApiEndpoint(listEnrollmentsEndpoint())
  async enrollmentList(
    @IdParam() id: string,
    @Query() query: PageQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<EnrollmentResponseDto>> {
    const page = await this.enrollments.list(id, query.page);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: MARKETING_AUTOMATION_MESSAGES.ENROLLMENTS_LOADED,
    });
  }

  @Post(':id/enrollments')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(enrollEndpoint())
  async enroll(
    @IdParam() id: string,
    @Body() body: EnrollContactsRequestDto
  ): Promise<UnifiedGetResponse<EnrollResultResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.enrollments.enroll(id, body.contactIds),
      message: MARKETING_AUTOMATION_MESSAGES.ENROLLED,
    });
  }

  @Post(':id/enrollments/:enrollmentId/stop')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(stopEnrollmentEndpoint())
  async stop(
    @IdParam() id: string,
    @IdParam('enrollmentId') enrollmentId: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.enrollments.stop(id, enrollmentId);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: MARKETING_AUTOMATION_MESSAGES.ENROLLMENT_STOPPED,
    });
  }
}
