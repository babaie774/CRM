import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE_PATH,
} from '@modules/base/auth/domain/constant';
import { Public } from '@modules/base/auth/presentation/decorator';
import { COMMON_MESSAGES } from '@modules/base/core/domain/constant';
import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import { Environment } from '@modules/base/core/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags } from '@nestjs/swagger';
import { FastifyReply, FastifyRequest } from 'fastify';

import {
  IDENTITY_MESSAGES,
  USER_AGENT_MAX_LENGTH,
} from '../../domain/constant';
import {
  changePasswordEndpoint,
  loginEndpoint,
  logoutEndpoint,
  profileEndpoint,
  refreshEndpoint,
  revokeSessionEndpoint,
  sessionsEndpoint,
} from '../../use-case/config';
import {
  ChangePasswordRequestDto,
  LoginRequestDto,
  ProfileResponseDto,
  SessionResponseDto,
} from '../../use-case/dto';
import { AuthService, IssuedTokens, UserService } from '../../use-case/service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  private readonly isCookieSecure: boolean;

  constructor(
    private readonly auth: AuthService,
    private readonly users: UserService,
    private readonly context: RequestContextService,
    config: ConfigService
  ) {
    this.isCookieSecure = config.getOrThrow<Environment>(
      ENVIRONMENT_CONFIG_KEY
    ).auth.isCookieSecure;
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(loginEndpoint())
  async login(
    @Body() body: LoginRequestDto,
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply
  ): Promise<UnifiedGetResponse<ProfileResponseDto>> {
    const issued = await this.auth.login(body, {
      userAgent:
        request.headers['user-agent']?.slice(0, USER_AGENT_MAX_LENGTH) ?? null,
      ipAddress: request.ip ?? null,
    });
    this.setCookies(reply, issued);
    return GetResponseFactory.createGetResponse({
      data: issued.profile,
      message: IDENTITY_MESSAGES.LOGGED_IN,
    });
  }

  @Post('refresh')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(refreshEndpoint())
  async refresh(
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply
  ): Promise<UnifiedGetResponse<ProfileResponseDto>> {
    const issued = await this.auth.refresh(
      request.cookies?.[REFRESH_TOKEN_COOKIE]
    );
    this.setCookies(reply, issued);
    return GetResponseFactory.createGetResponse({
      data: issued.profile,
      message: COMMON_MESSAGES.OPERATION_COMPLETED,
    });
  }

  @Post('logout')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(logoutEndpoint())
  async logout(
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply
  ): Promise<UnifiedGetResponse<null>> {
    await this.auth.logout(request.cookies?.[REFRESH_TOKEN_COOKIE]);
    reply.clearCookie(ACCESS_TOKEN_COOKIE, { path: '/' });
    reply.clearCookie(REFRESH_TOKEN_COOKIE, {
      path: REFRESH_TOKEN_COOKIE_PATH,
    });
    return GetResponseFactory.createGetResponse({
      data: null,
      message: IDENTITY_MESSAGES.LOGGED_OUT,
    });
  }

  @Get('me')
  @ApiEndpoint(profileEndpoint())
  async me(): Promise<UnifiedGetResponse<ProfileResponseDto>> {
    const profile = await this.auth.getProfile(this.context.getActor());
    return GetResponseFactory.createGetResponse({
      data: profile,
      message: IDENTITY_MESSAGES.PROFILE_LOADED,
    });
  }

  @Get('sessions')
  @ApiEndpoint(sessionsEndpoint())
  async sessions(): Promise<UnifiedGetResponse<SessionResponseDto[]>> {
    const actor = this.context.getActor();
    const sessions = await this.auth.listSessions(
      actor.userId,
      actor.sessionId ?? null
    );
    return GetResponseFactory.createGetResponse({
      data: sessions,
      message: IDENTITY_MESSAGES.SESSIONS_LOADED,
    });
  }

  @Delete('sessions/:id')
  @ApiEndpoint(revokeSessionEndpoint())
  async revokeSession(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.auth.revokeSession(this.context.getUserId(), id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: IDENTITY_MESSAGES.SESSION_REVOKED,
    });
  }

  @Post('password')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(changePasswordEndpoint())
  async changePassword(
    @Body() body: ChangePasswordRequestDto
  ): Promise<UnifiedGetResponse<null>> {
    await this.users.changeOwnPassword(body);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: IDENTITY_MESSAGES.PASSWORD_CHANGED,
    });
  }

  private setCookies(reply: FastifyReply, issued: IssuedTokens): void {
    const base = {
      httpOnly: true,
      secure: this.isCookieSecure,
      sameSite: 'lax' as const,
    };
    reply.setCookie(ACCESS_TOKEN_COOKIE, issued.accessToken, {
      ...base,
      path: '/',
      maxAge: issued.accessTtlSeconds,
    });
    reply.setCookie(REFRESH_TOKEN_COOKIE, issued.refreshToken, {
      ...base,
      path: REFRESH_TOKEN_COOKIE_PATH,
      maxAge: issued.refreshTtlSeconds,
    });
  }
}
