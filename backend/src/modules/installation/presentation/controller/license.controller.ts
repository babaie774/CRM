import { RoleType } from '@modules/base/auth/domain/enum';
import { OnPremOnly, Roles } from '@modules/base/auth/presentation/decorator';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Post, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { INSTALLATION_MESSAGES as M } from '../../domain/constant';
import {
  activateModuleEndpoint,
  licenseStatusEndpoint,
  uploadLicenseEndpoint,
} from '../../use-case/config';
import {
  LicenseStatusResponseDto,
  SignedFileRequestDto,
} from '../../use-case/dto';
import { LicenseService, Uploader } from '../../use-case/service';

@ApiTags('License')
@Controller('license')
@OnPremOnly()
export class LicenseController {
  constructor(
    private readonly license: LicenseService,
    private readonly context: RequestContextService
  ) {}

  @Get()
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(licenseStatusEndpoint())
  async status(): One<LicenseStatusResponseDto> {
    return ok(await this.license.status(), M.STATUS_LOADED);
  }

  @Put()
  @Roles(RoleType.OWNER)
  @ApiEndpoint(uploadLicenseEndpoint())
  async upload(
    @Body() body: SignedFileRequestDto
  ): One<LicenseStatusResponseDto> {
    return ok(
      await this.license.uploadLicense(body.content, this.uploader()),
      M.LICENSE_SAVED
    );
  }

  @Post('modules')
  @Roles(RoleType.OWNER)
  @ApiEndpoint(activateModuleEndpoint())
  async activate(
    @Body() body: SignedFileRequestDto
  ): One<LicenseStatusResponseDto> {
    return ok(
      await this.license.activateModule(body.content, this.uploader()),
      M.MODULE_ACTIVATED
    );
  }

  private uploader(): Uploader {
    return {
      tenantId: this.context.getTenantId(),
      userId: this.context.getActor().userId,
    };
  }
}
