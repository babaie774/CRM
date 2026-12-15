import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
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
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { PORTAL_MESSAGES } from '../../domain/constant';
import {
  invitePortalAccountEndpoint,
  listPortalAccountsEndpoint,
  portalAccountSessionsEndpoint,
  resendPortalInviteEndpoint,
  revokePortalAccountSessionsEndpoint,
  setPortalAccountStatusEndpoint,
} from '../../use-case/config';
import {
  InvitePortalAccountRequestDto,
  PortalAccountQueryRequestDto,
  PortalAccountResponseDto,
  PortalInviteResponseDto,
  PortalSessionResponseDto,
} from '../../use-case/dto';
import { PortalAccountService } from '../../use-case/service';

type InviteResponse = Promise<UnifiedGetResponse<PortalInviteResponseDto>>;
type AccountResponse = Promise<UnifiedGetResponse<PortalAccountResponseDto>>;

/** Staff manage customer portal logins (21.02). */
@ApiTags('Portal accounts')
@Controller('portal-accounts')
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class PortalAccountController {
  constructor(private readonly accounts: PortalAccountService) {}

  @Get()
  @ApiEndpoint(listPortalAccountsEndpoint())
  async list(
    @Query() query: PortalAccountQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<PortalAccountResponseDto>> {
    const page = await this.accounts.findPage(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: PORTAL_MESSAGES.ACCOUNTS_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(invitePortalAccountEndpoint())
  async invite(@Body() body: InvitePortalAccountRequestDto): InviteResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.accounts.invite(body.contactId),
      message: PORTAL_MESSAGES.ACCOUNT_INVITED,
      status: HttpStatus.CREATED,
    });
  }

  @Post(':id/resend')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(resendPortalInviteEndpoint())
  async resend(@IdParam() id: string): InviteResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.accounts.resendInvite(id),
      message: PORTAL_MESSAGES.ACCOUNT_INVITED,
    });
  }

  @Post(':id/disable')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(setPortalAccountStatusEndpoint())
  async disable(@IdParam() id: string): AccountResponse {
    return this.setDisabled(id, true);
  }

  @Post(':id/enable')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(setPortalAccountStatusEndpoint())
  async enable(@IdParam() id: string): AccountResponse {
    return this.setDisabled(id, false);
  }

  @Get(':id/sessions')
  @ApiEndpoint(portalAccountSessionsEndpoint())
  async sessions(
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<PortalSessionResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.accounts.listSessions(id),
      message: PORTAL_MESSAGES.SESSIONS_LOADED,
    });
  }

  @Post(':id/revoke-sessions')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(revokePortalAccountSessionsEndpoint())
  async revokeSessions(
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.accounts.revokeSessions(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: PORTAL_MESSAGES.SESSIONS_REVOKED,
    });
  }

  private async setDisabled(id: string, isDisabled: boolean): AccountResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.accounts.setDisabled(id, isDisabled),
      message: PORTAL_MESSAGES.ACCOUNT_UPDATED,
    });
  }
}
