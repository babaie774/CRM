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
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
} from '@nestjs/common';

import { MARKETING_AUTOMATION_MESSAGES } from '../../domain/constant';
import {
  cancelMessageEndpoint,
  listMessagesEndpoint,
  scheduleMessageEndpoint,
} from '../../use-case/config';
import {
  CampaignMessageResponseDto,
  ScheduleMessageRequestDto,
} from '../../use-case/dto';
import { CampaignMessageService } from '../../use-case/service';
import { MarketingManagers } from '../decorator';

@Controller('campaign-messages')
@MarketingManagers()
export class CampaignMessageController {
  constructor(private readonly messages: CampaignMessageService) {}

  @Get()
  @ApiEndpoint(listMessagesEndpoint())
  async list(
    @Query() query: PageQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<CampaignMessageResponseDto>> {
    const page = await this.messages.list(query.page);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: MARKETING_AUTOMATION_MESSAGES.MESSAGES_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(scheduleMessageEndpoint())
  async schedule(
    @Body() body: ScheduleMessageRequestDto
  ): Promise<UnifiedGetResponse<CampaignMessageResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.messages.schedule(body),
      message: MARKETING_AUTOMATION_MESSAGES.MESSAGE_SCHEDULED,
      status: HttpStatus.CREATED,
    });
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(cancelMessageEndpoint())
  async cancel(
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<CampaignMessageResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.messages.cancel(id),
      message: MARKETING_AUTOMATION_MESSAGES.MESSAGE_CANCELLED,
    });
  }
}
