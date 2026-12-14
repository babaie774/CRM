import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SETUP_TEMPLATE_MESSAGES as M } from '../../domain/constant';
import {
  dismissGuideEndpoint,
  guidesEndpoint,
  installSetupEndpoint,
  removeSamplesEndpoint,
  resetGuidesEndpoint,
  setupIndustriesEndpoint,
  startChecklistEndpoint,
} from '../../use-case/config';
import {
  GuideKeyRequestDto,
  InstallSetupRequestDto,
  SampleRemovalResponseDto,
  SetupIndustryResponseDto,
  SetupInstallResponseDto,
  StartChecklistResponseDto,
} from '../../use-case/dto';
import {
  GettingStartedService,
  GuideService,
  SetupTemplateService,
} from '../../use-case/service';

@ApiTags('Setup')
@Controller('setup')
export class SetupTemplateController {
  constructor(
    private readonly setups: SetupTemplateService,
    private readonly start: GettingStartedService,
    private readonly guides: GuideService
  ) {}

  @Get('industries')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(setupIndustriesEndpoint())
  async industries(): One<SetupIndustryResponseDto[]> {
    return ok(await this.setups.industries(), M.TEMPLATES_LOADED);
  }

  @Post('installs')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(installSetupEndpoint())
  async install(
    @Body() body: InstallSetupRequestDto
  ): One<SetupInstallResponseDto> {
    return ok(
      await this.setups.install(body.industry, body.withSamples),
      M.INSTALLED,
      true
    );
  }

  @Delete('samples')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(removeSamplesEndpoint())
  async removeSamples(): One<SampleRemovalResponseDto> {
    return ok(await this.setups.removeSamples(), M.SAMPLES_REMOVED);
  }

  @Get('start')
  @ApiEndpoint(startChecklistEndpoint())
  async checklist(): One<StartChecklistResponseDto> {
    return ok(await this.start.checklist(), M.START_LOADED);
  }

  @Get('guides')
  @ApiEndpoint(guidesEndpoint())
  async dismissed(): One<string[]> {
    return ok(await this.guides.dismissed(), M.GUIDES_LOADED);
  }

  @Post('guides/dismissed')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(dismissGuideEndpoint())
  async dismiss(@Body() body: GuideKeyRequestDto): One<null> {
    await this.guides.dismiss(body.key);
    return ok(null, M.GUIDE_DISMISSED);
  }

  @Delete('guides/dismissed')
  @ApiEndpoint(resetGuidesEndpoint())
  async reset(): One<null> {
    await this.guides.reset();
    return ok(null, M.GUIDES_RESET);
  }
}
