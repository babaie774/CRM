import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseEnumPipe,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { COMMUNICATION_MESSAGES } from '../../domain/constant';
import { MessageChannel } from '../../domain/enum';
import {
  deleteTemplateEndpoint,
  listTemplatesEndpoint,
  saveTemplateEndpoint,
} from '../../use-case/config';
import {
  MessageTemplateResponseDto,
  SaveMessageTemplateRequestDto,
} from '../../use-case/dto';
import { MessageTemplateService } from '../../use-case/service';

@ApiTags('Messages')
@Controller('message-templates')
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class MessageTemplateController {
  constructor(private readonly templates: MessageTemplateService) {}

  @Get()
  @Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
  @ApiEndpoint(listTemplatesEndpoint())
  async list(
    @Query('channel', new ParseEnumPipe(MessageChannel, { optional: true }))
    channel?: MessageChannel
  ): Promise<UnifiedGetResponse<MessageTemplateResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.templates.findAll(channel),
      message: COMMUNICATION_MESSAGES.TEMPLATE_LIST_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(saveTemplateEndpoint())
  async create(
    @Body() body: SaveMessageTemplateRequestDto
  ): Promise<UnifiedGetResponse<MessageTemplateResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.templates.create(body),
      message: COMMUNICATION_MESSAGES.TEMPLATE_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @ApiEndpoint(saveTemplateEndpoint())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: SaveMessageTemplateRequestDto
  ): Promise<UnifiedGetResponse<MessageTemplateResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.templates.update(id, body),
      message: COMMUNICATION_MESSAGES.TEMPLATE_SAVED,
    });
  }

  @Delete(':id')
  @ApiEndpoint(deleteTemplateEndpoint())
  async remove(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.templates.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: COMMUNICATION_MESSAGES.TEMPLATE_DELETED,
    });
  }
}
