import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  Post,
  Put,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { EXTENSIBILITY_MESSAGES as MSG } from '../../domain/constant';
import {
  getTypeEndpoint,
  layoutEndpoint,
  layoutsEndpoint,
  listTypesEndpoint,
  saveLayoutEndpoint,
  saveTypeEndpoint,
} from '../../use-case/config';
import {
  LayoutResponseDto,
  ObjectTypeResponseDto,
  SaveLayoutRequestDto,
  SaveObjectTypeRequestDto,
} from '../../use-case/dto';
import { LayoutService, ObjectTypeService } from '../../use-case/service';

@ApiTags('Extensibility')
@Controller('extensibility/types')
export class ObjectTypeController {
  constructor(
    private readonly types: ObjectTypeService,
    private readonly layouts: LayoutService
  ) {}

  @Get()
  @ApiEndpoint(listTypesEndpoint())
  async list(): One<ObjectTypeResponseDto[]> {
    return ok(await this.types.list(), MSG.TYPES_LOADED);
  }

  @Get(':key')
  @ApiEndpoint(getTypeEndpoint())
  async get(@Param('key') key: string): One<ObjectTypeResponseDto> {
    return ok(await this.types.getOne(key), MSG.TYPE_LOADED);
  }

  @Post()
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(saveTypeEndpoint())
  async create(
    @Body() body: SaveObjectTypeRequestDto
  ): One<ObjectTypeResponseDto> {
    return ok(await this.types.create(body), MSG.TYPE_SAVED, true);
  }

  @Put(':key')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(saveTypeEndpoint())
  async update(
    @Param('key') key: string,
    @Body() body: SaveObjectTypeRequestDto
  ): One<ObjectTypeResponseDto> {
    return ok(await this.types.update(key, body), MSG.TYPE_SAVED);
  }

  @Get(':key/layout')
  @ApiEndpoint(layoutEndpoint())
  async layout(@Param('key') key: string): One<LayoutResponseDto> {
    return ok(await this.layouts.mine(key), MSG.LAYOUT_LOADED);
  }

  @Get(':key/layouts')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(layoutsEndpoint())
  async layoutsOf(@Param('key') key: string): One<LayoutResponseDto[]> {
    return ok(await this.layouts.all(key), MSG.LAYOUT_LOADED);
  }

  @Put(':key/layouts/:role')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(saveLayoutEndpoint())
  async saveLayout(
    @Param('key') key: string,
    @Param('role', new ParseEnumPipe(RoleType)) role: RoleType,
    @Body() body: SaveLayoutRequestDto
  ): One<LayoutResponseDto> {
    return ok(await this.layouts.save(key, role, body), MSG.LAYOUT_SAVED);
  }
}
