import { Public } from '@modules/base/auth/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { FastifyReply } from 'fastify';

import { INBOX_MESSAGES as M } from '../../domain/constant';
import {
  verifyWebhookEndpoint,
  visitorChatEndpoint,
  visitorSendEndpoint,
  webhookEndpoint,
} from '../../use-case/config';
import {
  VisitorChatResponseDto,
  VisitorMessageRequestDto,
  WebhookResponseDto,
} from '../../use-case/dto';
import { InboundService } from '../../use-case/service';

/** Messenger webhooks and the website chat box; no login. */
@ApiTags('Inbox (public)')
@Controller('public/inbox/:token')
@Public()
export class PublicInboxController {
  constructor(private readonly inbound: InboundService) {}

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(webhookEndpoint())
  async webhook(
    @Param('token') token: string,
    @Body() body: unknown
  ): One<WebhookResponseDto> {
    return ok(
      { received: await this.inbound.webhook(token, body) },
      M.RECEIVED
    );
  }

  @Get('webhook')
  @ApiEndpoint(verifyWebhookEndpoint())
  async verify(
    @Param('token') token: string,
    @Res({ passthrough: true }) reply: FastifyReply,
    @Query('hub.verify_token') verifyToken = '',
    @Query('hub.challenge') challenge = ''
  ): Promise<string> {
    const echo = await this.inbound.verify(token, verifyToken, challenge);
    reply.type('text/plain; charset=utf-8');
    return echo;
  }

  @Get('chat/:visitorId')
  @ApiEndpoint(visitorChatEndpoint())
  async read(
    @Param('token') token: string,
    @Param('visitorId') visitorId: string
  ): One<VisitorChatResponseDto> {
    return ok(
      await this.inbound.visitorRead(token, visitorId),
      M.CONVERSATION_LOADED
    );
  }

  @Post('chat')
  @ApiEndpoint(visitorSendEndpoint())
  async send(
    @Param('token') token: string,
    @Body() body: VisitorMessageRequestDto
  ): One<VisitorChatResponseDto> {
    return ok(
      await this.inbound.visitorSend(
        token,
        body.visitorId,
        body.text,
        body.name
      ),
      M.RECEIVED,
      true
    );
  }
}
