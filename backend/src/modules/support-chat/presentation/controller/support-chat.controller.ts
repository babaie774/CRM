import { CloudOnly } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SUPPORT_CHAT_MESSAGES as M } from '../../domain/constant';
import {
  myReplyEndpoint,
  myThreadEndpoint,
  myThreadsEndpoint,
  myUnreadEndpoint,
  openThreadEndpoint,
} from '../../use-case/config';
import {
  OpenSupportThreadRequestDto,
  SupportMessageRequestDto,
  SupportThreadDetailResponseDto,
  SupportThreadResponseDto,
  SupportUnreadResponseDto,
} from '../../use-case/dto';
import { SupportChatService } from '../../use-case/service';

/** The in-app support chat of a business user (29.07). */
@ApiTags('Support chat')
@Controller('support-chat')
@CloudOnly()
export class SupportChatController {
  constructor(private readonly chat: SupportChatService) {}

  @Get('threads')
  @ApiEndpoint(myThreadsEndpoint())
  async list(): One<SupportThreadResponseDto[]> {
    return ok(await this.chat.list(), M.THREADS_LOADED);
  }

  @Get('unread')
  @ApiEndpoint(myUnreadEndpoint())
  async unread(): One<SupportUnreadResponseDto> {
    return ok({ count: await this.chat.unread() }, M.UNREAD_LOADED);
  }

  @Post('threads')
  @ApiEndpoint(openThreadEndpoint())
  async open(
    @Body() body: OpenSupportThreadRequestDto
  ): One<SupportThreadDetailResponseDto> {
    return ok(await this.chat.open(body), M.THREAD_CREATED);
  }

  @Get('threads/:id')
  @ApiEndpoint(myThreadEndpoint())
  async get(@IdParam() id: string): One<SupportThreadDetailResponseDto> {
    return ok(await this.chat.get(id), M.THREAD_LOADED);
  }

  @Post('threads/:id/messages')
  @ApiEndpoint(myReplyEndpoint())
  async reply(
    @IdParam() id: string,
    @Body() body: SupportMessageRequestDto
  ): One<SupportThreadDetailResponseDto> {
    return ok(await this.chat.reply(id, body), M.MESSAGE_SENT);
  }
}
