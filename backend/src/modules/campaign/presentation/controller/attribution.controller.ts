import { PackageKey, RoleType } from '@modules/base/auth/domain/enum';
import {
  RequirePackage,
  Roles,
} from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Delete, Get, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CAMPAIGN_MESSAGES as M } from '../../domain/constant';
import {
  addTouchEndpoint,
  attributionReportEndpoint,
  deleteTouchEndpoint,
  listTouchesEndpoint,
} from '../../use-case/config';
import {
  AddTouchRequestDto,
  AttributionQueryRequestDto,
  AttributionReportResponseDto,
  TouchResponseDto,
} from '../../use-case/dto';
import { AttributionService } from '../../use-case/service';

type Touches = One<TouchResponseDto[]>;

@ApiTags('Campaigns')
@Controller('attribution')
@RequirePackage(PackageKey.MARKETING)
export class AttributionController {
  constructor(private readonly attribution: AttributionService) {}

  @Get('report')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(attributionReportEndpoint())
  async report(
    @Query() query: AttributionQueryRequestDto
  ): One<AttributionReportResponseDto> {
    return ok(await this.attribution.report(query), M.REPORT_LOADED);
  }

  @Get('contacts/:id/touches')
  @ApiEndpoint(listTouchesEndpoint())
  async touches(@IdParam() id: string): Touches {
    return ok(await this.attribution.touches(id), M.TOUCHES_LOADED);
  }

  @Post('contacts/:id/touches')
  @ApiEndpoint(addTouchEndpoint())
  async add(@IdParam() id: string, @Body() body: AddTouchRequestDto): Touches {
    return ok(await this.attribution.add(id, body), M.TOUCH_ADDED, true);
  }

  @Delete('touches/:id')
  @ApiEndpoint(deleteTouchEndpoint())
  async remove(@IdParam() id: string): One<null> {
    await this.attribution.remove(id);
    return ok(null, M.TOUCH_DELETED);
  }
}
