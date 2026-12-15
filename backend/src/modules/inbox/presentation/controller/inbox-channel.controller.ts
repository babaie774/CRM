import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Post, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { INBOX_MESSAGES as M } from '../../domain/constant';
import {
  listChannelsEndpoint,
  saveChannelEndpoint,
} from '../../use-case/config';
import { ChannelResponseDto, SaveChannelRequestDto } from '../../use-case/dto';
import { InboxChannelService } from '../../use-case/service';

@ApiTags('Inbox')
@Controller('inbox/channels')
@Roles(...TENANT_WIDE_ROLES)
export class InboxChannelController {
  constructor(private readonly channels: InboxChannelService) {}

  @Get()
  @ApiEndpoint(listChannelsEndpoint())
  async list(): One<ChannelResponseDto[]> {
    return ok(await this.channels.list(), M.CHANNELS_LOADED);
  }

  @Post()
  @ApiEndpoint(saveChannelEndpoint())
  async create(@Body() body: SaveChannelRequestDto): One<ChannelResponseDto> {
    return ok(await this.channels.save(null, body), M.CHANNEL_SAVED, true);
  }

  @Put(':id')
  @ApiEndpoint(saveChannelEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveChannelRequestDto
  ): One<ChannelResponseDto> {
    return ok(await this.channels.save(id, body), M.CHANNEL_SAVED);
  }
}
