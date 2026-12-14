import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Delete, Get, Post, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { ACCESS_MESSAGES as M } from '../../domain/constant';
import {
  accessOptionsEndpoint,
  assignRoleEndpoint,
  deleteRoleEndpoint,
  listAssignmentsEndpoint,
  listRolesEndpoint,
  saveRoleEndpoint,
} from '../../use-case/config';
import {
  AccessOptionsResponseDto,
  AssignRoleRequestDto,
  CustomRoleResponseDto,
  RoleAssignmentResponseDto,
  SaveCustomRoleRequestDto,
} from '../../use-case/dto';
import { CustomRoleService } from '../../use-case/service';

type Saved = One<CustomRoleResponseDto>;

@ApiTags('Access')
@Controller('access')
export class CustomRoleController {
  constructor(private readonly roles: CustomRoleService) {}

  @Get('options')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(accessOptionsEndpoint())
  options(): One<AccessOptionsResponseDto> {
    return Promise.resolve(ok(this.roles.options(), M.OPTIONS_LOADED));
  }

  @Get('roles')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(listRolesEndpoint())
  async list(): One<CustomRoleResponseDto[]> {
    return ok(await this.roles.list(), M.ROLES_LOADED);
  }

  @Post('roles')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(saveRoleEndpoint())
  async create(@Body() body: SaveCustomRoleRequestDto): Saved {
    return ok(await this.roles.save(null, body), M.ROLE_SAVED, true);
  }

  @Put('roles/:id')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(saveRoleEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveCustomRoleRequestDto
  ): Saved {
    return ok(await this.roles.save(id, body), M.ROLE_SAVED);
  }

  @Delete('roles/:id')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(deleteRoleEndpoint())
  async remove(@IdParam() id: string): One<null> {
    await this.roles.remove(id);
    return ok(null, M.ROLE_DELETED);
  }

  @Get('assignments')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(listAssignmentsEndpoint())
  async assignments(): One<RoleAssignmentResponseDto[]> {
    return ok(await this.roles.assignments(), M.ROLES_LOADED);
  }

  @Put('users/:id/role')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(assignRoleEndpoint())
  async assign(
    @IdParam() id: string,
    @Body() body: AssignRoleRequestDto
  ): One<null> {
    await this.roles.assign(id, body.roleId ?? null);
    return ok(null, M.ASSIGNED);
  }
}
