import { createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';

import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  StreamableFile,
} from '@nestjs/common';
import { ApiConsumes, ApiTags } from '@nestjs/swagger';
import { FastifyRequest } from 'fastify';

import {
  IMPORT_MAX_BYTES,
  ORG_TRANSFER_MESSAGES as M,
} from '../../domain/constant';
import {
  applyImportEndpoint,
  downloadExportEndpoint,
  exportEndpoint,
  previewImportEndpoint,
  uploadImportEndpoint,
} from '../../use-case/config';
import {
  ApplyImportRequestDto,
  ExportRequestDto,
  ExportResponseDto,
  ImportPreviewResponseDto,
  PreviewImportRequestDto,
  UploadedImportResponseDto,
} from '../../use-case/dto';
import {
  OrgTransferFilesService,
  OrgTransferService,
} from '../../use-case/service';

@ApiTags('Organization transfer')
@Controller('org-transfer')
@Roles(RoleType.OWNER)
export class OrgTransferController {
  constructor(
    private readonly transfer: OrgTransferService,
    private readonly files: OrgTransferFilesService
  ) {}

  @Post('exports')
  @ApiEndpoint(exportEndpoint())
  async export(@Body() body: ExportRequestDto): One<ExportResponseDto> {
    return ok(await this.transfer.export(body), M.EXPORT_READY);
  }

  @Get('exports/:id/download')
  @ApiEndpoint(downloadExportEndpoint())
  async download(@IdParam() id: string): Promise<StreamableFile> {
    const file = await this.transfer.exportFile(id);
    return new StreamableFile(this.files.stream(file), {
      type: 'application/octet-stream',
      disposition: `attachment; filename="crm-export-${id}.crmx"`,
    });
  }

  @Post('imports')
  @ApiConsumes('multipart/form-data')
  @ApiEndpoint(uploadImportEndpoint())
  async upload(@Req() request: FastifyRequest): One<UploadedImportResponseDto> {
    if (!request.isMultipart()) throw AppException.badRequest(M.FILE_REQUIRED);
    const part = await request.file({
      limits: { fileSize: IMPORT_MAX_BYTES, files: 1 },
    });
    if (!part) throw AppException.badRequest(M.FILE_REQUIRED);
    const target = await this.transfer.newImportPath();
    await pipeline(part.file, createWriteStream(target.file, { flags: 'wx' }));
    if (part.file.truncated) {
      await this.files.remove(target.file);
      throw AppException.badRequest(M.FILE_TOO_LARGE);
    }
    return ok({ id: target.id, size: part.file.bytesRead }, M.UPLOADED);
  }

  @Post('imports/:id/preview')
  @ApiEndpoint(previewImportEndpoint())
  async preview(
    @IdParam() id: string,
    @Body() body: PreviewImportRequestDto
  ): One<ImportPreviewResponseDto> {
    return ok(
      await this.transfer.preview(id, body.passphrase),
      M.PREVIEW_READY
    );
  }

  @Post('imports/:id/apply')
  @ApiEndpoint(applyImportEndpoint())
  async apply(
    @IdParam() id: string,
    @Body() body: ApplyImportRequestDto
  ): One<null> {
    await this.transfer.apply(id, body);
    return ok(null, M.IMPORTED);
  }
}
