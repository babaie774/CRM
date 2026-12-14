import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { PackageKey, RoleType } from '@modules/base/auth/domain/enum';
import {
  RequirePackage,
  Roles,
} from '@modules/base/auth/presentation/decorator';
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

import { DEAL_MESSAGES } from '../../domain/constant';
import {
  deletePipelineEndpoint,
  listPipelinesEndpoint,
  savePipelineEndpoint,
} from '../../use-case/config';
import {
  PipelineResponseDto,
  SavePipelineRequestDto,
} from '../../use-case/dto';
import { PipelineService } from '../../use-case/service';

const MANAGERS = TENANT_WIDE_ROLES;

@ApiTags('Pipelines')
@Controller('pipelines')
@RequirePackage(PackageKey.MARKETING)
@Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
export class PipelineController {
  constructor(private readonly pipelines: PipelineService) {}

  @Get()
  @ApiEndpoint(listPipelinesEndpoint())
  async list(): Promise<UnifiedGetResponse<PipelineResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.pipelines.findAll(),
      message: DEAL_MESSAGES.PIPELINE_LIST_LOADED,
    });
  }

  @Post()
  @Roles(...MANAGERS)
  @ApiEndpoint(savePipelineEndpoint())
  async create(
    @Body() body: SavePipelineRequestDto
  ): Promise<UnifiedGetResponse<PipelineResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.pipelines.create(body),
      message: DEAL_MESSAGES.PIPELINE_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @Roles(...MANAGERS)
  @ApiEndpoint(savePipelineEndpoint())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: SavePipelineRequestDto
  ): Promise<UnifiedGetResponse<PipelineResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.pipelines.update(id, body),
      message: DEAL_MESSAGES.PIPELINE_SAVED,
    });
  }

  @Delete(':id')
  @Roles(...MANAGERS)
  @ApiEndpoint(deletePipelineEndpoint())
  async remove(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.pipelines.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: DEAL_MESSAGES.PIPELINE_DELETED,
    });
  }
}
