import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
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

import { EXTENSIBILITY_MESSAGES as MSG } from '../../domain/constant';
import {
  createLinkEndpoint,
  deleteLinkEndpoint,
  listLinksEndpoint,
  listRelationsEndpoint,
  saveRelationEndpoint,
} from '../../use-case/config';
import {
  CreateLinkRequestDto,
  LinkQueryRequestDto,
  RecordLinkResponseDto,
  RelationTypeResponseDto,
  SaveRelationTypeRequestDto,
} from '../../use-case/dto';
import { RelationService } from '../../use-case/service';

@ApiTags('Extensibility')
@Controller('extensibility')
export class RelationController {
  constructor(private readonly relations: RelationService) {}

  @Get('relations')
  @ApiEndpoint(listRelationsEndpoint())
  async list(): One<RelationTypeResponseDto[]> {
    return ok(await this.relations.list(), MSG.RELATIONS_LOADED);
  }

  @Post('relations')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(saveRelationEndpoint())
  async create(
    @Body() body: SaveRelationTypeRequestDto
  ): One<RelationTypeResponseDto> {
    return ok(await this.relations.save(null, body), MSG.RELATION_SAVED, true);
  }

  @Put('relations/:id')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(saveRelationEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveRelationTypeRequestDto
  ): One<RelationTypeResponseDto> {
    return ok(await this.relations.save(id, body), MSG.RELATION_SAVED);
  }

  @Get('links')
  @ApiEndpoint(listLinksEndpoint())
  async links(
    @Query() query: LinkQueryRequestDto
  ): One<RecordLinkResponseDto[]> {
    return ok(await this.relations.linksOf(query.recordId), MSG.LINKS_LOADED);
  }

  @Post('links')
  @ApiEndpoint(createLinkEndpoint())
  async link(@Body() body: CreateLinkRequestDto): One<null> {
    await this.relations.link(body);
    return ok(null, MSG.LINK_SAVED, true);
  }

  @Delete('links/:id')
  @ApiEndpoint(deleteLinkEndpoint())
  async unlink(@IdParam() id: string): One<null> {
    await this.relations.unlink(id);
    return ok(null, MSG.LINK_REMOVED);
  }
}
