import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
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

import { DOC_TEMPLATE_MESSAGES as M } from '../../domain/constant';
import {
  docFieldsEndpoint,
  getDocTemplateEndpoint,
  listDocTemplatesEndpoint,
  removeDocTemplateEndpoint,
  renderDocEndpoint,
  saveDocTemplateEndpoint,
} from '../../use-case/config';
import {
  DocFieldResponseDto,
  DocFieldsQueryRequestDto,
  DocTemplateQueryRequestDto,
  DocTemplateResponseDto,
  RenderDocRequestDto,
  RenderedDocResponseDto,
  SaveDocTemplateRequestDto,
} from '../../use-case/dto';
import { DocTemplateService } from '../../use-case/service';

type Template = One<DocTemplateResponseDto>;

@ApiTags('Document templates')
@Controller('document-templates')
export class DocTemplateController {
  constructor(private readonly templates: DocTemplateService) {}

  @Get()
  @ApiEndpoint(listDocTemplatesEndpoint())
  async list(
    @Query() query: DocTemplateQueryRequestDto
  ): One<DocTemplateResponseDto[]> {
    return ok(await this.templates.list(query.kind), M.LOADED);
  }

  @Get('fields')
  @ApiEndpoint(docFieldsEndpoint())
  async fields(
    @Query() query: DocFieldsQueryRequestDto
  ): One<DocFieldResponseDto[]> {
    return ok(this.templates.fields(query.kind), M.FIELDS_LOADED);
  }

  @Post()
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(saveDocTemplateEndpoint())
  async create(@Body() body: SaveDocTemplateRequestDto): Template {
    return ok(await this.templates.save(null, body), M.SAVED, true);
  }

  @Get(':id')
  @ApiEndpoint(getDocTemplateEndpoint())
  async get(@IdParam() id: string): Template {
    return ok(await this.templates.get(id), M.ONE_LOADED);
  }

  @Put(':id')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(saveDocTemplateEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveDocTemplateRequestDto
  ): Template {
    return ok(await this.templates.save(id, body), M.SAVED);
  }

  @Delete(':id')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(removeDocTemplateEndpoint())
  async remove(@IdParam() id: string): One<null> {
    await this.templates.remove(id);
    return ok(null, M.REMOVED);
  }

  @Post(':id/render')
  @ApiEndpoint(renderDocEndpoint())
  async render(
    @IdParam() id: string,
    @Body() body: RenderDocRequestDto
  ): One<RenderedDocResponseDto> {
    return ok(await this.templates.render(id, body.recordId), M.RENDERED);
  }
}
