import { IdParam } from '@modules/base/core/presentation/decorator';
import { Many, ok, okPage, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { INBOX_MESSAGES as M } from '../../domain/constant';
import {
  claimEndpoint,
  closeEndpoint,
  getConversationEndpoint,
  linkContactEndpoint,
  listConversationsEndpoint,
  sendMessageEndpoint,
  transferEndpoint,
} from '../../use-case/config';
import {
  ConversationDetailResponseDto,
  ConversationItemResponseDto,
  ConversationQueryRequestDto,
  LinkContactRequestDto,
  SendMessageRequestDto,
  TransferRequestDto,
} from '../../use-case/dto';
import { ConversationService } from '../../use-case/service';

type Detail = One<ConversationDetailResponseDto>;

@ApiTags('Inbox')
@Controller('inbox/conversations')
export class ConversationController {
  constructor(private readonly conversations: ConversationService) {}

  @Get()
  @ApiEndpoint(listConversationsEndpoint())
  async list(
    @Query() query: ConversationQueryRequestDto
  ): Many<ConversationItemResponseDto> {
    return okPage(await this.conversations.list(query), M.CONVERSATIONS_LOADED);
  }

  @Get(':id')
  @ApiEndpoint(getConversationEndpoint())
  async get(@IdParam() id: string): Detail {
    return ok(await this.conversations.get(id), M.CONVERSATION_LOADED);
  }

  @Post(':id/messages')
  @ApiEndpoint(sendMessageEndpoint())
  async send(
    @IdParam() id: string,
    @Body() body: SendMessageRequestDto
  ): Detail {
    return ok(
      await this.conversations.send(id, body),
      body.isNote ? M.NOTE_SAVED : M.MESSAGE_SENT,
      true
    );
  }

  @Post(':id/claim')
  @ApiEndpoint(claimEndpoint())
  async claim(@IdParam() id: string): Detail {
    return ok(await this.conversations.claim(id), M.CLAIMED);
  }

  @Post(':id/transfer')
  @ApiEndpoint(transferEndpoint())
  async transfer(
    @IdParam() id: string,
    @Body() body: TransferRequestDto
  ): Detail {
    return ok(await this.conversations.transfer(id, body), M.TRANSFERRED);
  }

  @Post(':id/close')
  @ApiEndpoint(closeEndpoint())
  async close(@IdParam() id: string): Detail {
    return ok(await this.conversations.setClosed(id, true), M.CLOSED);
  }

  @Post(':id/reopen')
  @ApiEndpoint(closeEndpoint())
  async reopen(@IdParam() id: string): Detail {
    return ok(await this.conversations.setClosed(id, false), M.REOPENED);
  }

  @Post(':id/link')
  @ApiEndpoint(linkContactEndpoint())
  async link(
    @IdParam() id: string,
    @Body() body: LinkContactRequestDto
  ): Detail {
    return ok(await this.conversations.link(id, body.contactId), M.LINKED);
  }
}
