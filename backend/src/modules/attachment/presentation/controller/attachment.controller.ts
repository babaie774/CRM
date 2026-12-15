import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Patch,
  Post,
  Query,
  Req,
  StreamableFile,
} from '@nestjs/common';
import { ApiConsumes, ApiTags } from '@nestjs/swagger';
import { FastifyRequest } from 'fastify';

import {
  ATTACHMENT_MAX_BYTES,
  ATTACHMENT_MESSAGES,
} from '../../domain/constant';
import {
  deleteAttachmentEndpoint,
  publishAttachmentEndpoint,
  downloadAttachmentEndpoint,
  listAttachmentsEndpoint,
  uploadAttachmentEndpoint,
} from '../../use-case/config';
import {
  AttachmentRecordQueryRequestDto,
  AttachmentResponseDto,
  PublishAttachmentRequestDto,
  UploadAttachmentQueryRequestDto,
  UploadedFileInput,
} from '../../use-case/dto';
import { AttachmentService } from '../../use-case/service';

@ApiTags('Attachments')
@Controller('attachments')
@Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
export class AttachmentController {
  constructor(private readonly attachments: AttachmentService) {}

  @Get()
  @ApiEndpoint(listAttachmentsEndpoint())
  async list(
    @Query() query: AttachmentRecordQueryRequestDto
  ): Promise<UnifiedGetResponse<AttachmentResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.attachments.findForRecord(query),
      message: ATTACHMENT_MESSAGES.LIST_LOADED,
    });
  }

  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiEndpoint(uploadAttachmentEndpoint())
  async upload(
    @Query() query: UploadAttachmentQueryRequestDto,
    @Req() request: FastifyRequest
  ): Promise<UnifiedGetResponse<AttachmentResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.attachments.upload(query, await readFile(request)),
      message: ATTACHMENT_MESSAGES.UPLOADED,
      status: HttpStatus.CREATED,
    });
  }

  @Get(':id/download')
  @ApiEndpoint(downloadAttachmentEndpoint())
  async download(@IdParam() id: string): Promise<StreamableFile> {
    const file = await this.attachments.download(id);
    return new StreamableFile(file.stream, {
      type: file.mimeType,
      disposition: `attachment; filename*=UTF-8''${encodeURIComponent(file.fileName)}`,
    });
  }

  @Patch(':id/portal')
  @ApiEndpoint(publishAttachmentEndpoint())
  async publish(
    @IdParam() id: string,
    @Body() body: PublishAttachmentRequestDto
  ): Promise<UnifiedGetResponse<AttachmentResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.attachments.setPortalVisible(id, body.isPortalVisible),
      message: ATTACHMENT_MESSAGES.PORTAL_UPDATED,
    });
  }

  @Delete(':id')
  @ApiEndpoint(deleteAttachmentEndpoint())
  async remove(@IdParam() id: string): Promise<UnifiedGetResponse<null>> {
    await this.attachments.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: ATTACHMENT_MESSAGES.DELETED,
    });
  }
}

/** Reads the single "file" part; too large or missing becomes a 400. */
const readFile = async (
  request: FastifyRequest
): Promise<UploadedFileInput> => {
  if (!request.isMultipart()) {
    throw AppException.badRequest(ATTACHMENT_MESSAGES.FILE_REQUIRED);
  }
  const part = await request.file({
    limits: { fileSize: ATTACHMENT_MAX_BYTES, files: 1 },
  });
  if (!part) {
    throw AppException.badRequest(ATTACHMENT_MESSAGES.FILE_REQUIRED);
  }
  try {
    return {
      fileName: part.filename,
      mimeType: part.mimetype,
      content: await part.toBuffer(),
    };
  } catch {
    throw AppException.badRequest(ATTACHMENT_MESSAGES.FILE_TOO_LARGE);
  }
};
