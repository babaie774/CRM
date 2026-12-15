import { RoleType } from '@modules/base/auth/domain/enum';
import { CloudOnly, Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { ok, okPage, One, Many } from '@modules/base/response/use-case/factory';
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
import { ApiTags } from '@nestjs/swagger';

import { SUPPORT_CHAT_MESSAGES as M } from '../../domain/constant';
import {
  deskCloseEndpoint,
  deskListEndpoint,
  deskReplyEndpoint,
  deskThreadEndpoint,
  deskUnreadEndpoint,
} from '../../use-case/config';
import {
  SupportDeskQueryRequestDto,
  SupportThreadDetailResponseDto,
  SupportThreadResponseDto,
  SupportUnreadResponseDto,
  VendorReplyRequestDto,
} from '../../use-case/dto';
import { SupportDeskService } from '../../use-case/service';

/** The vendor's support desk (29.07). */
@ApiTags('Vendor: support chat')
@Controller('vendor/support-chat')
@CloudOnly()
@Roles(RoleType.ADMIN, RoleType.SUPPORT)
export class SupportDeskController {
  constructor(private readonly desk: SupportDeskService) {}

  @Get()
  @ApiEndpoint(deskListEndpoint())
  async list(
    @Query() query: SupportDeskQueryRequestDto
  ): Many<SupportThreadResponseDto> {
    return okPage(await this.desk.findPage(query), M.THREADS_LOADED);
  }

  @Get('unread')
  @ApiEndpoint(deskUnreadEndpoint())
  async unread(): One<SupportUnreadResponseDto> {
    return ok({ count: await this.desk.unread() }, M.UNREAD_LOADED);
  }

  @Get(':id')
  @ApiEndpoint(deskThreadEndpoint())
  async get(@IdParam() id: string): One<SupportThreadDetailResponseDto> {
    return ok(await this.desk.get(id), M.THREAD_LOADED);
  }

  @Post(':id/messages')
  @ApiEndpoint(deskReplyEndpoint())
  async reply(
    @IdParam() id: string,
    @Body() body: VendorReplyRequestDto
  ): One<SupportThreadDetailResponseDto> {
    return ok(await this.desk.reply(id, body), M.MESSAGE_SENT);
  }

  @Post(':id/close')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(deskCloseEndpoint())
  async close(@IdParam() id: string): One<SupportThreadDetailResponseDto> {
    return ok(await this.desk.close(id), M.THREAD_CLOSED);
  }
}
