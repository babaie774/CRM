import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { Many, ok, okPage, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { DATA_IMPORT_MESSAGES as M } from '../../domain/constant';
import {
  addImportRowsEndpoint,
  applyImportEndpoint,
  createImportEndpoint,
  deleteImportEndpoint,
  finishImportUploadEndpoint,
  getImportEndpoint,
  importPresetsEndpoint,
  importReportEndpoint,
  listImportsEndpoint,
} from '../../use-case/config';
import {
  AddImportRowsRequestDto,
  CreateImportRequestDto,
  ImportJobQueryRequestDto,
  ImportJobResponseDto,
  ImportPresetsResponseDto,
  ImportReportResponseDto,
} from '../../use-case/dto';
import { DataImportService } from '../../use-case/service';

@ApiTags('Data import')
@Controller('imports')
@Roles(...TENANT_WIDE_ROLES)
export class DataImportController {
  constructor(private readonly imports: DataImportService) {}

  @Get('presets')
  @ApiEndpoint(importPresetsEndpoint())
  presets(): One<ImportPresetsResponseDto> {
    return Promise.resolve(ok(this.imports.presets(), M.PRESETS_LOADED));
  }

  @Get()
  @ApiEndpoint(listImportsEndpoint())
  async list(
    @Query() query: ImportJobQueryRequestDto
  ): Many<ImportJobResponseDto> {
    return okPage(await this.imports.findPage(query), M.JOBS_LOADED);
  }

  @Get(':id')
  @ApiEndpoint(getImportEndpoint())
  async get(@IdParam() id: string): One<ImportJobResponseDto> {
    return ok(await this.imports.getOne(id), M.JOB_LOADED);
  }

  @Get(':id/report')
  @ApiEndpoint(importReportEndpoint())
  async report(@IdParam() id: string): One<ImportReportResponseDto> {
    return ok(await this.imports.report(id), M.JOB_LOADED);
  }

  @Post()
  @ApiEndpoint(createImportEndpoint())
  async create(
    @Body() body: CreateImportRequestDto
  ): One<ImportJobResponseDto> {
    return ok(await this.imports.create(body), M.JOB_CREATED, true);
  }

  @Post(':id/rows')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(addImportRowsEndpoint())
  async addRows(
    @IdParam() id: string,
    @Body() body: AddImportRowsRequestDto
  ): One<ImportJobResponseDto> {
    return ok(await this.imports.addRows(id, body), M.ROWS_ADDED);
  }

  @Post(':id/check')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(finishImportUploadEndpoint())
  async check(@IdParam() id: string): One<ImportJobResponseDto> {
    return ok(await this.imports.finishUpload(id), M.CHECKED);
  }

  @Post(':id/apply')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(applyImportEndpoint())
  async apply(@IdParam() id: string): One<ImportJobResponseDto> {
    return ok(await this.imports.applyNext(id), M.APPLIED);
  }

  @Delete(':id')
  @ApiEndpoint(deleteImportEndpoint())
  async remove(@IdParam() id: string): One<null> {
    await this.imports.remove(id);
    return ok(null, M.DELETED);
  }
}
