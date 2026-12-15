import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import {
  UnifiedGetResponse,
  UnifiedPaginatedResponse,
} from '@modules/base/response/domain/interface';
import {
  GetResponseFactory,
  PaginatedResponseFactory,
} from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, HttpStatus, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { COMMUNICATION_MESSAGES } from '../../domain/constant';
import { MessageStatus } from '../../domain/enum';
import {
  bulkSmsEndpoint,
  listMessagesEndpoint,
  sendSmsEndpoint,
} from '../../use-case/config';
import {
  BulkSmsRequestDto,
  BulkSmsResultResponseDto,
  MessageLogQueryRequestDto,
  MessageLogResponseDto,
  SendSmsRequestDto,
} from '../../use-case/dto';
import { MessageBulkService, MessageService } from '../../use-case/service';

const SEND_RESULT_MESSAGE: Record<MessageStatus, string> = {
  [MessageStatus.SENT]: COMMUNICATION_MESSAGES.MESSAGE_SENT,
  [MessageStatus.FAILED]: COMMUNICATION_MESSAGES.MESSAGE_FAILED,
  [MessageStatus.SKIPPED]: COMMUNICATION_MESSAGES.MESSAGE_SKIPPED,
  [MessageStatus.QUEUED]: COMMUNICATION_MESSAGES.BULK_QUEUED,
  [MessageStatus.SENDING]: COMMUNICATION_MESSAGES.BULK_QUEUED,
};

@ApiTags('Messages')
@Controller('messages')
@Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
export class MessageController {
  constructor(
    private readonly messages: MessageService,
    private readonly bulk: MessageBulkService
  ) {}

  @Get()
  @ApiEndpoint(listMessagesEndpoint())
  async list(
    @Query() query: MessageLogQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<MessageLogResponseDto>> {
    const page = await this.messages.findPage(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: COMMUNICATION_MESSAGES.LOG_LOADED,
    });
  }

  @Post('sms')
  @ApiEndpoint(sendSmsEndpoint())
  async sendSms(
    @Body() body: SendSmsRequestDto
  ): Promise<UnifiedGetResponse<MessageLogResponseDto>> {
    const log = await this.messages.sendSmsAndDescribe(body);
    return GetResponseFactory.createGetResponse({
      data: log,
      message: SEND_RESULT_MESSAGE[log.status],
      status: HttpStatus.CREATED,
    });
  }

  @Post('sms/bulk')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(bulkSmsEndpoint())
  async sendBulkSms(
    @Body() body: BulkSmsRequestDto
  ): Promise<UnifiedGetResponse<BulkSmsResultResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.bulk.queueSms(body),
      message: COMMUNICATION_MESSAGES.BULK_QUEUED,
      status: HttpStatus.CREATED,
    });
  }
}
