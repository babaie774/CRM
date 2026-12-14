import { IdParam } from '@modules/base/core/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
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
} from '@nestjs/common';

import { MARKETING_AUTOMATION_MESSAGES } from '../../domain/constant';
import {
  deleteSegmentEndpoint,
  listSegmentsEndpoint,
  previewSegmentEndpoint,
  saveSegmentEndpoint,
} from '../../use-case/config';
import {
  PreviewSegmentRequestDto,
  SaveSegmentRequestDto,
  SegmentPreviewResponseDto,
  SegmentResponseDto,
} from '../../use-case/dto';
import { SegmentService } from '../../use-case/service';
import { MarketingManagers } from '../decorator';

type SegmentResponse = Promise<UnifiedGetResponse<SegmentResponseDto>>;

@Controller('contact-segments')
@MarketingManagers()
export class ContactSegmentController {
  constructor(private readonly segments: SegmentService) {}

  @Get()
  @ApiEndpoint(listSegmentsEndpoint())
  async list(): Promise<UnifiedGetResponse<SegmentResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.segments.list(),
      message: MARKETING_AUTOMATION_MESSAGES.SEGMENTS_LOADED,
    });
  }

  /** Before ":id" routes so "preview" is never read as an id. */
  @Post('preview')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(previewSegmentEndpoint())
  async preview(
    @Body() body: PreviewSegmentRequestDto
  ): Promise<UnifiedGetResponse<SegmentPreviewResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.segments.preview(body.conditions),
      message: MARKETING_AUTOMATION_MESSAGES.SEGMENT_PREVIEWED,
    });
  }

  @Post()
  @ApiEndpoint(saveSegmentEndpoint())
  async create(@Body() body: SaveSegmentRequestDto): SegmentResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.segments.create(body),
      message: MARKETING_AUTOMATION_MESSAGES.SEGMENT_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @ApiEndpoint(saveSegmentEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveSegmentRequestDto
  ): SegmentResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.segments.update(id, body),
      message: MARKETING_AUTOMATION_MESSAGES.SEGMENT_SAVED,
    });
  }

  @Delete(':id')
  @ApiEndpoint(deleteSegmentEndpoint())
  async remove(@IdParam() id: string): Promise<UnifiedGetResponse<null>> {
    await this.segments.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: MARKETING_AUTOMATION_MESSAGES.SEGMENT_DELETED,
    });
  }
}
