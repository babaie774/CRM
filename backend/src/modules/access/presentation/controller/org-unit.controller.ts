import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Delete, Get, Post, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { ACCESS_MESSAGES as M } from '../../domain/constant';
import {
  deleteUnitEndpoint,
  listUnitsEndpoint,
  saveUnitEndpoint,
  setMembersEndpoint,
} from '../../use-case/config';
import {
  OrgUnitResponseDto,
  SaveOrgUnitRequestDto,
  SetUnitMembersRequestDto,
} from '../../use-case/dto';
import { OrgUnitService } from '../../use-case/service';

type Saved = One<OrgUnitResponseDto>;

@ApiTags('Branches')
@Controller('org-units')
export class OrgUnitController {
  constructor(private readonly units: OrgUnitService) {}

  @Get()
  @ApiEndpoint(listUnitsEndpoint())
  async list(): One<OrgUnitResponseDto[]> {
    return ok(await this.units.tree(), M.UNITS_LOADED);
  }

  @Post()
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(saveUnitEndpoint())
  async create(@Body() body: SaveOrgUnitRequestDto): Saved {
    return ok(await this.units.save(null, body), M.UNIT_SAVED, true);
  }

  @Put(':id')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(saveUnitEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveOrgUnitRequestDto
  ): Saved {
    return ok(await this.units.save(id, body), M.UNIT_SAVED);
  }

  @Delete(':id')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(deleteUnitEndpoint())
  async remove(@IdParam() id: string): One<null> {
    await this.units.remove(id);
    return ok(null, M.UNIT_DELETED);
  }

  @Put(':id/members')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(setMembersEndpoint())
  async setMembers(
    @IdParam() id: string,
    @Body() body: SetUnitMembersRequestDto
  ): Saved {
    return ok(await this.units.setMembers(id, body.userIds), M.MEMBERS_SAVED);
  }
}
