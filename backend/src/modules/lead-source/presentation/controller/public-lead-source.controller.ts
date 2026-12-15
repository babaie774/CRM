import { Public } from '@modules/base/auth/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  type RawBodyRequest,
  Req,
  Res,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { FastifyReply, FastifyRequest } from 'fastify';

import {
  LEAD_SOURCE_MESSAGES as M,
  META_SIGNATURE_HEADER,
  SOURCE_SECRET_HEADER,
} from '../../domain/constant';
import {
  leadSourceVerifyEndpoint,
  leadSourceWebhookEndpoint,
} from '../../use-case/config';
import { LeadIntakeResponseDto } from '../../use-case/dto';
import { LeadSourceIntakeService } from '../../use-case/service';

/** Where Meta, Divar, Sheypoor or a bridge post new leads; no login. */
@ApiTags('Lead sources (public)')
@Controller('public/lead-sources/:token')
@Public()
export class PublicLeadSourceController {
  constructor(private readonly intake: LeadSourceIntakeService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(leadSourceWebhookEndpoint())
  async receive(
    @Param('token') token: string,
    @Body() body: unknown,
    @Req() request: RawBodyRequest<FastifyRequest>,
    @Headers(META_SIGNATURE_HEADER) signature?: string,
    @Headers(SOURCE_SECRET_HEADER) secret?: string
  ): One<LeadIntakeResponseDto> {
    return ok(
      await this.intake.receive(token, body, {
        rawBody: request.rawBody,
        signature,
        secret,
      }),
      M.RECEIVED
    );
  }

  @Get()
  @ApiEndpoint(leadSourceVerifyEndpoint())
  async verify(
    @Param('token') token: string,
    @Res({ passthrough: true }) reply: FastifyReply,
    @Query('hub.verify_token') verifyToken = '',
    @Query('hub.challenge') challenge = ''
  ): Promise<string> {
    const echo = await this.intake.verify(token, verifyToken, challenge);
    reply.type('text/plain; charset=utf-8');
    return echo;
  }
}
