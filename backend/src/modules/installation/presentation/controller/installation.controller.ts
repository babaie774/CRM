import { Public } from '@modules/base/auth/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { INSTALLATION_MESSAGES as M } from '../../domain/constant';
import { installationEndpoint } from '../../use-case/config';
import { InstallationResponseDto } from '../../use-case/dto';
import { LicenseService } from '../../use-case/service';

@ApiTags('License')
@Controller('installation')
export class InstallationController {
  constructor(private readonly license: LicenseService) {}

  /** Lets the panel show the screens of this kind of installation only. */
  @Get()
  @Public()
  @ApiEndpoint(installationEndpoint())
  installation(): One<InstallationResponseDto> {
    return Promise.resolve(ok({ mode: this.license.mode }, M.MODE_LOADED));
  }
}
