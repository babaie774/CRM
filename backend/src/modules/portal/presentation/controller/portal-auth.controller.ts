import { Public } from '@modules/base/auth/presentation/decorator';
import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import { Environment } from '@modules/base/core/domain/interface';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags } from '@nestjs/swagger';
import { FastifyReply, FastifyRequest } from 'fastify';

import { PORTAL_MESSAGES, PORTAL_REFRESH_COOKIE } from '../../domain/constant';
import {
  acceptPortalInviteEndpoint,
  portalLoginEndpoint,
  portalLogoutEndpoint,
  portalRefreshEndpoint,
  portalResetConfirmEndpoint,
  portalResetRequestEndpoint,
} from '../../use-case/config';
import {
  AcceptPortalInviteRequestDto,
  PortalLoginRequestDto,
  PortalResetConfirmRequestDto,
  PortalResetRequestDto,
} from '../../use-case/dto';
import { PortalAuthService, PortalTokens } from '../../use-case/service';

import {
  clearPortalCookies,
  portalClient,
  setPortalCookies,
} from './portal-cookie.util';

type Done = Promise<UnifiedGetResponse<null>>;

/** Customer sign-in (21.02). Public for the staff guard. */
@ApiTags('Portal auth')
@Controller('portal/auth')
@Public()
export class PortalAuthController {
  private readonly isCookieSecure: boolean;

  constructor(
    private readonly auth: PortalAuthService,
    config: ConfigService
  ) {
    this.isCookieSecure = config.getOrThrow<Environment>(
      ENVIRONMENT_CONFIG_KEY
    ).auth.isCookieSecure;
  }

  @Post('accept-invite')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(acceptPortalInviteEndpoint())
  async acceptInvite(
    @Body() body: AcceptPortalInviteRequestDto,
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply
  ): Done {
    return this.signedIn(
      reply,
      await this.auth.acceptInvite(body, portalClient(request))
    );
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(portalLoginEndpoint())
  async login(
    @Body() body: PortalLoginRequestDto,
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply
  ): Done {
    return this.signedIn(
      reply,
      await this.auth.login(body, portalClient(request))
    );
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(portalRefreshEndpoint())
  async refresh(
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply
  ): Done {
    return this.signedIn(
      reply,
      await this.auth.refresh(request.cookies?.[PORTAL_REFRESH_COOKIE])
    );
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(portalLogoutEndpoint())
  async logout(
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply
  ): Done {
    await this.auth.logout(request.cookies?.[PORTAL_REFRESH_COOKIE]);
    clearPortalCookies(reply);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: PORTAL_MESSAGES.LOGGED_OUT,
    });
  }

  @Post('reset/request')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(portalResetRequestEndpoint())
  async requestReset(@Body() body: PortalResetRequestDto): Done {
    await this.auth.requestReset(body);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: PORTAL_MESSAGES.RESET_SENT,
    });
  }

  @Post('reset/confirm')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(portalResetConfirmEndpoint())
  async confirmReset(@Body() body: PortalResetConfirmRequestDto): Done {
    await this.auth.confirmReset(body);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: PORTAL_MESSAGES.PASSWORD_CHANGED,
    });
  }

  private signedIn(
    reply: FastifyReply,
    tokens: PortalTokens
  ): UnifiedGetResponse<null> {
    setPortalCookies(reply, tokens, this.isCookieSecure);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: PORTAL_MESSAGES.LOGGED_IN,
    });
  }
}
