import { Public } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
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
  Post,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { PORTAL_MESSAGES } from '../../domain/constant';
import {
  portalChangePasswordEndpoint,
  portalDownloadEndpoint,
  portalFilesEndpoint,
  portalProfileEndpoint,
  portalRevokeSessionEndpoint,
  portalSessionsEndpoint,
} from '../../use-case/config';
import {
  PortalChangePasswordRequestDto,
  PortalFileResponseDto,
  PortalProfileResponseDto,
  PortalSessionResponseDto,
} from '../../use-case/dto';
import {
  PortalAuthService,
  PortalContextService,
  PortalProfileService,
} from '../../use-case/service';
import { PortalAuthGuard } from '../guard';

/** The signed-in customer's own data; nothing here takes a contact id. */
@ApiTags('Portal')
@Controller('portal/me')
@Public()
@UseGuards(PortalAuthGuard)
export class PortalMeController {
  constructor(
    private readonly profiles: PortalProfileService,
    private readonly auth: PortalAuthService,
    private readonly portal: PortalContextService
  ) {}

  @Get()
  @ApiEndpoint(portalProfileEndpoint())
  async profile(): Promise<UnifiedGetResponse<PortalProfileResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.profiles.profile(this.portal.get()),
      message: PORTAL_MESSAGES.PROFILE_LOADED,
    });
  }

  @Get('files')
  @ApiEndpoint(portalFilesEndpoint())
  async files(): Promise<UnifiedGetResponse<PortalFileResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.profiles.listFiles(this.portal.get()),
      message: PORTAL_MESSAGES.FILES_LOADED,
    });
  }

  @Get('files/:id/download')
  @ApiEndpoint(portalDownloadEndpoint())
  async download(@IdParam() id: string): Promise<StreamableFile> {
    const file = await this.profiles.download(this.portal.get(), id);
    return new StreamableFile(file.stream, {
      type: file.mimeType,
      disposition: `attachment; filename*=UTF-8''${encodeURIComponent(file.fileName)}`,
    });
  }

  @Get('sessions')
  @ApiEndpoint(portalSessionsEndpoint())
  async sessions(): Promise<UnifiedGetResponse<PortalSessionResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.auth.listSessions(this.portal.get()),
      message: PORTAL_MESSAGES.SESSIONS_LOADED,
    });
  }

  @Delete('sessions/:id')
  @ApiEndpoint(portalRevokeSessionEndpoint())
  async revokeSession(
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.auth.revokeSession(this.portal.get(), id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: PORTAL_MESSAGES.SESSION_REVOKED,
    });
  }

  @Post('password')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(portalChangePasswordEndpoint())
  async changePassword(
    @Body() body: PortalChangePasswordRequestDto
  ): Promise<UnifiedGetResponse<null>> {
    await this.auth.changePassword(this.portal.get(), body);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: PORTAL_MESSAGES.PASSWORD_CHANGED,
    });
  }
}
