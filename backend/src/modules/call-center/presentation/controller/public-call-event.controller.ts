import { Public } from '@modules/base/auth/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CALL_CENTER_MESSAGES } from '../../domain/constant';
import { callEventEndpoint } from '../../use-case/config';
import { CallEventRequestDto, CallEventResponseDto } from '../../use-case/dto';
import { CallEventService } from '../../use-case/service';

/** Where the phone system, or a bridge in front of it, reports calls (06.02). */
@ApiTags('Call center')
@Controller('public/telephony')
@Public()
export class PublicCallEventController {
  constructor(private readonly events: CallEventService) {}

  @Post(':token/events')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(callEventEndpoint())
  async receive(
    @Param('token') token: string,
    @Body() body: CallEventRequestDto
  ): Promise<UnifiedGetResponse<CallEventResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: { callId: await this.events.handle(token, body) },
      message: CALL_CENTER_MESSAGES.EVENT_ACCEPTED,
    });
  }
}
