import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { EXTENSIBILITY_MESSAGES as MSG } from '../../domain/constant';
import {
  installPackageEndpoint,
  listPackagesEndpoint,
  listPagesEndpoint,
  listVersionsEndpoint,
  restoreVersionEndpoint,
  savePageEndpoint,
} from '../../use-case/config';
import {
  ConfigVersionResponseDto,
  PackageResponseDto,
  PortalPageResponseDto,
  SavePortalPageRequestDto,
  VersionQueryRequestDto,
} from '../../use-case/dto';
import {
  ConfigVersionService,
  PackageService,
  PortalPageService,
  RestoreService,
} from '../../use-case/service';

/** Versions, packages and portal pages: the managers' configuration screens. */
@ApiTags('Extensibility')
@Controller('extensibility')
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class ConfigController {
  constructor(
    private readonly versions: ConfigVersionService,
    private readonly restorer: RestoreService,
    private readonly packages: PackageService,
    private readonly pages: PortalPageService
  ) {}

  @Get('versions')
  @ApiEndpoint(listVersionsEndpoint())
  async list(
    @Query() query: VersionQueryRequestDto
  ): One<ConfigVersionResponseDto[]> {
    return ok(
      await this.versions.list(query.kind, query.refId),
      MSG.VERSIONS_LOADED
    );
  }

  @Post('versions/:id/restore')
  @Roles(RoleType.OWNER)
  @ApiEndpoint(restoreVersionEndpoint())
  async restore(@IdParam() id: string): One<ConfigVersionResponseDto[]> {
    return ok(await this.restorer.restore(id), MSG.VERSION_RESTORED);
  }

  @Get('packages')
  @ApiEndpoint(listPackagesEndpoint())
  async packagesList(): One<PackageResponseDto[]> {
    return ok(await this.packages.list(), MSG.PACKAGES_LOADED);
  }

  @Post('packages/:key/install')
  @Roles(RoleType.OWNER)
  @ApiEndpoint(installPackageEndpoint())
  async install(@Param('key') key: string): One<PackageResponseDto> {
    return ok(await this.packages.install(key), MSG.PACKAGE_INSTALLED);
  }

  @Get('portal-pages')
  @ApiEndpoint(listPagesEndpoint())
  async pagesList(): One<PortalPageResponseDto[]> {
    return ok(await this.pages.list(), MSG.PAGES_LOADED);
  }

  @Post('portal-pages')
  @ApiEndpoint(savePageEndpoint())
  async createPage(
    @Body() body: SavePortalPageRequestDto
  ): One<PortalPageResponseDto> {
    return ok(await this.pages.save(null, body), MSG.PAGE_SAVED, true);
  }

  @Put('portal-pages/:id')
  @ApiEndpoint(savePageEndpoint())
  async updatePage(
    @IdParam() id: string,
    @Body() body: SavePortalPageRequestDto
  ): One<PortalPageResponseDto> {
    return ok(await this.pages.save(id, body), MSG.PAGE_SAVED);
  }
}
