import { Public } from '@modules/base/auth/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { PORTAL_MESSAGES as M } from '../../domain/constant';
import {
  portalNoticesEndpoint,
  portalNoticesReadEndpoint,
} from '../../use-case/config';
import { PortalNoticeResponseDto } from '../../use-case/dto';
import {
  PortalContextService,
  PortalNoticeService,
} from '../../use-case/service';
import { PortalAuthGuard } from '../guard';

/** The signed-in customer's notices (21.08). */
@ApiTags('Portal')
@Controller('portal/me/notices')
@Public()
@UseGuards(PortalAuthGuard)
export class PortalNoticeController {
  constructor(
    private readonly notices: PortalNoticeService,
    private readonly portal: PortalContextService
  ) {}

  @Get()
  @ApiEndpoint(portalNoticesEndpoint())
  async list(): One<PortalNoticeResponseDto[]> {
    return ok(await this.notices.mine(this.portal.get()), M.NOTICES_LOADED);
  }

  @Post('read-all')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(portalNoticesReadEndpoint())
  async readAll(): One<null> {
    await this.notices.markAllRead(this.portal.get());
    return ok(null, M.NOTICES_READ);
  }
}
