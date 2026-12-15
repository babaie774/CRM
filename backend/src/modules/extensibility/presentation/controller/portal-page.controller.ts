import { Public } from '@modules/base/auth/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';
import { PortalAuthGuard } from '@modules/portal/presentation/guard';

import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { EXTENSIBILITY_MESSAGES as MSG } from '../../domain/constant';
import {
  portalPageEndpoint,
  portalPagesEndpoint,
  portalRequestEndpoint,
} from '../../use-case/config';
import {
  ObjectRecordResponseDto,
  PortalPageSummaryResponseDto,
  PortalPageViewResponseDto,
  PortalRecordRequestDto,
} from '../../use-case/dto';
import { PortalViewService } from '../../use-case/service';

/** The customer's portal pages; nothing here trusts a staff session. */
@ApiTags('Portal pages')
@Controller('portal/pages')
@Public()
@UseGuards(PortalAuthGuard)
export class PortalPageController {
  constructor(private readonly view: PortalViewService) {}

  @Get()
  @ApiEndpoint(portalPagesEndpoint())
  async list(): One<PortalPageSummaryResponseDto[]> {
    return ok(await this.view.pages(), MSG.PAGES_LOADED);
  }

  @Get(':key')
  @ApiEndpoint(portalPageEndpoint())
  async get(@Param('key') key: string): One<PortalPageViewResponseDto> {
    return ok(await this.view.page(key), MSG.PAGE_LOADED);
  }

  @Post(':key/requests')
  @ApiEndpoint(portalRequestEndpoint())
  async request(
    @Param('key') key: string,
    @Body() body: PortalRecordRequestDto
  ): One<ObjectRecordResponseDto> {
    return ok(await this.view.submit(key, body), MSG.PORTAL_REQUEST_SENT, true);
  }
}
