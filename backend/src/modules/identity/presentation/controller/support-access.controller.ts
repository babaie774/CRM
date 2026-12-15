import { RoleType } from '@modules/base/auth/domain/enum';
import { CloudOnly, Roles } from '@modules/base/auth/presentation/decorator';
import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import { Environment } from '@modules/base/core/domain/interface';
import {
  UnifiedGetResponse,
  UnifiedPaginatedResponse,
} from '@modules/base/response/domain/interface';
import {
  GetResponseFactory,
  PaginatedResponseFactory,
} from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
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
  decideSupportAccessEndpoint,
  enterSupportAccessEndpoint,
  requestSupportAccessEndpoint,
  staffSupportAccessListEndpoint,
  tenantSupportAccessListEndpoint,
} from '../../use-case/config';
import {
  ProfileResponseDto,
  RequestSupportAccessRequestDto,
  SupportAccessQueryRequestDto,
  SupportAccessResponseDto,
} from '../../use-case/dto';
import { SupportAccessService } from '../../use-case/service';
import { writeAuthCookies } from '../util';

type Grant = Promise<UnifiedGetResponse<SupportAccessResponseDto>>;

/** Support login with the customer's permission (29.06). */
@ApiTags('Support access')
@Controller('support-access')
@CloudOnly()
export class SupportAccessController {
  private readonly isCookieSecure: boolean;

  constructor(
    private readonly grants: SupportAccessService,
    config: ConfigService
  ) {
    this.isCookieSecure = config.getOrThrow<Environment>(
      ENVIRONMENT_CONFIG_KEY
    ).auth.isCookieSecure;
  }

  @Post('staff')
  @Roles(RoleType.ADMIN, RoleType.SUPPORT)
  @ApiEndpoint(requestSupportAccessEndpoint())
  async request(@Body() body: RequestSupportAccessRequestDto): Grant {
    return GetResponseFactory.createGetResponse({
      data: await this.grants.request(body),
      message: IDENTITY_MESSAGES.SUPPORT_ACCESS_REQUESTED,
      status: HttpStatus.CREATED,
    });
  }

  @Get('staff')
  @Roles(RoleType.ADMIN, RoleType.SUPPORT)
  @ApiEndpoint(staffSupportAccessListEndpoint())
  async staffList(
    @Query() query: SupportAccessQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<SupportAccessResponseDto>> {
    const page = await this.grants.findForStaff(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: IDENTITY_MESSAGES.SUPPORT_ACCESS_LIST_LOADED,
    });
  }

  @Post('staff/:id/enter')
  @Roles(RoleType.ADMIN, RoleType.SUPPORT)
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(enterSupportAccessEndpoint())
  async enter(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply
  ): Promise<UnifiedGetResponse<ProfileResponseDto>> {
    const issued = await this.grants.enter(id, {
      userAgent:
        request.headers['user-agent']?.slice(0, USER_AGENT_MAX_LENGTH) ?? null,
      ipAddress: request.ip ?? null,
    });
    writeAuthCookies(reply, issued, this.isCookieSecure);
    return GetResponseFactory.createGetResponse({
      data: issued.profile,
      message: IDENTITY_MESSAGES.SUPPORT_ACCESS_ENTERED,
    });
  }

  @Get()
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(tenantSupportAccessListEndpoint())
  async tenantList(
    @Query() query: SupportAccessQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<SupportAccessResponseDto>> {
    const page = await this.grants.findForTenant(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: IDENTITY_MESSAGES.SUPPORT_ACCESS_LIST_LOADED,
    });
  }

  @Post(':id/approve')
  @Roles(RoleType.OWNER)
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(decideSupportAccessEndpoint())
  async approve(@Param('id', ParseUUIDPipe) id: string): Grant {
    return GetResponseFactory.createGetResponse({
      data: await this.grants.approve(id),
      message: IDENTITY_MESSAGES.SUPPORT_ACCESS_APPROVED,
    });
  }

  @Post(':id/deny')
  @Roles(RoleType.OWNER)
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(decideSupportAccessEndpoint())
  async deny(@Param('id', ParseUUIDPipe) id: string): Grant {
    return GetResponseFactory.createGetResponse({
      data: await this.grants.deny(id),
      message: IDENTITY_MESSAGES.SUPPORT_ACCESS_DENIED,
    });
  }

  @Post(':id/revoke')
  @Roles(RoleType.OWNER)
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(decideSupportAccessEndpoint())
  async revoke(@Param('id', ParseUUIDPipe) id: string): Grant {
    return GetResponseFactory.createGetResponse({
      data: await this.grants.revoke(id),
      message: IDENTITY_MESSAGES.SUPPORT_ACCESS_REVOKED,
    });
  }
}
