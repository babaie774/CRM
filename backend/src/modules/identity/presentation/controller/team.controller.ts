import { TENANT_ROLES } from '@modules/base/auth/domain/constant';
import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { IDENTITY_MESSAGES } from '../../domain/constant';
import {
  deleteTeamEndpoint,
  listTeamsEndpoint,
  saveTeamEndpoint,
} from '../../use-case/config';
import { SaveTeamRequestDto, TeamResponseDto } from '../../use-case/dto';
import { TeamService } from '../../use-case/service';

const TENANT_STAFF = TENANT_ROLES;

@ApiTags('Teams')
@Controller('teams')
export class TeamController {
  constructor(private readonly teams: TeamService) {}

  @Get()
  @Roles(...TENANT_STAFF)
  @ApiEndpoint(listTeamsEndpoint())
  async list(): Promise<UnifiedGetResponse<TeamResponseDto[]>> {
    const teams = await this.teams.findAll();
    return GetResponseFactory.createGetResponse({
      data: teams.map(team => TeamResponseDto.fromEntity(team)),
      message: IDENTITY_MESSAGES.TEAM_LIST_LOADED,
    });
  }

  @Post()
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(saveTeamEndpoint())
  async create(
    @Body() body: SaveTeamRequestDto
  ): Promise<UnifiedGetResponse<TeamResponseDto>> {
    const team = await this.teams.create(body);
    return GetResponseFactory.createGetResponse({
      data: TeamResponseDto.fromEntity(team),
      message: IDENTITY_MESSAGES.TEAM_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(saveTeamEndpoint())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: SaveTeamRequestDto
  ): Promise<UnifiedGetResponse<TeamResponseDto>> {
    const team = await this.teams.update(id, body);
    return GetResponseFactory.createGetResponse({
      data: TeamResponseDto.fromEntity(team),
      message: IDENTITY_MESSAGES.TEAM_SAVED,
    });
  }

  @Delete(':id')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(deleteTeamEndpoint())
  async remove(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.teams.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: IDENTITY_MESSAGES.TEAM_DELETED,
    });
  }
}
