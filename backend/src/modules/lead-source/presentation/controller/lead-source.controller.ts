import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { PackageKey } from '@modules/base/auth/domain/enum';
import {
  RequirePackage,
  Roles,
} from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { Many, ok, okPage, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { LEAD_SOURCE_MESSAGES as M } from '../../domain/constant';
import {
  deleteLeadSourceEndpoint,
  leadSourceEventsEndpoint,
  listLeadSourcesEndpoint,
  saveLeadSourceEndpoint,
} from '../../use-case/config';
import {
  LeadSourceEventQueryRequestDto,
  LeadSourceEventResponseDto,
  LeadSourceResponseDto,
  SaveLeadSourceRequestDto,
} from '../../use-case/dto';
import { LeadSourceService } from '../../use-case/service';

@ApiTags('Lead sources')
@Controller('lead-sources')
@Roles(...TENANT_WIDE_ROLES)
@RequirePackage(PackageKey.MARKETING)
export class LeadSourceController {
  constructor(private readonly sources: LeadSourceService) {}

  @Get()
  @ApiEndpoint(listLeadSourcesEndpoint())
  async list(): One<LeadSourceResponseDto[]> {
    return ok(await this.sources.findAll(), M.LOADED);
  }

  @Post()
  @ApiEndpoint(saveLeadSourceEndpoint())
  async create(
    @Body() body: SaveLeadSourceRequestDto
  ): One<LeadSourceResponseDto> {
    return ok(await this.sources.save(body), M.SAVED, true);
  }

  @Put(':id')
  @ApiEndpoint(saveLeadSourceEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveLeadSourceRequestDto
  ): One<LeadSourceResponseDto> {
    return ok(await this.sources.save(body, id), M.SAVED);
  }

  @Get(':id/events')
  @ApiEndpoint(leadSourceEventsEndpoint())
  async events(
    @IdParam() id: string,
    @Query() query: LeadSourceEventQueryRequestDto
  ): Many<LeadSourceEventResponseDto> {
    return okPage(await this.sources.events(id, query), M.EVENTS_LOADED);
  }

  @Delete(':id')
  @ApiEndpoint(deleteLeadSourceEndpoint())
  async remove(@IdParam() id: string): One<null> {
    await this.sources.remove(id);
    return ok(null, M.DELETED);
  }
}
