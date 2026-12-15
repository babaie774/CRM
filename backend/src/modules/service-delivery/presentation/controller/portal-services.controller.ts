import { Public } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';
import { PortalAuthGuard } from '@modules/portal/presentation/guard';

import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiConsumes, ApiTags } from '@nestjs/swagger';
import { FastifyRequest } from 'fastify';

import {
  SERVICE_DELIVERY_MESSAGES as M,
  SD_UPLOAD_MAX_BYTES,
} from '../../domain/constant';
import {
  portalAnswerEndpoint,
  portalItemEndpoint,
  portalServicesEndpoint,
  portalThreadEndpoint,
} from '../../use-case/config';
import {
  CustomerAnswerRequestDto,
  ItemTextRequestDto,
  PortalDocumentResponseDto,
  PortalJobResponseDto,
  PortalServicesResponseDto,
  ThreadMessageResponseDto,
  ThreadPostRequestDto,
  ThreadQueryRequestDto,
} from '../../use-case/dto';
import { CustomerDeliveryService, CustomerFile } from '../../use-case/service';

type Doc = One<PortalDocumentResponseDto>;
type Thread = One<ThreadMessageResponseDto[]>;

/** Reads the single "file" part; too large or missing becomes a 400. */
const readFile = async (request: FastifyRequest): Promise<CustomerFile> => {
  if (!request.isMultipart()) throw AppException.badRequest(M.FILE_REQUIRED);
  const part = await request.file({
    limits: { fileSize: SD_UPLOAD_MAX_BYTES, files: 1 },
  });
  if (!part) throw AppException.badRequest(M.FILE_REQUIRED);
  try {
    return {
      fileName: part.filename,
      mimeType: part.mimetype,
      content: await part.toBuffer(),
    };
  } catch {
    throw AppException.badRequest(M.FILE_TOO_LARGE);
  }
};

/** The customer's services in the portal; nothing here trusts a staff session. */
@ApiTags('Portal services')
@Controller('portal')
@Public()
@UseGuards(PortalAuthGuard)
export class PortalServicesController {
  constructor(private readonly customer: CustomerDeliveryService) {}

  @Get('services')
  @ApiEndpoint(portalServicesEndpoint())
  async overview(): One<PortalServicesResponseDto> {
    return ok(await this.customer.overview(), M.JOBS_LOADED);
  }

  @Post('services/jobs/:id/answer')
  @ApiEndpoint(portalAnswerEndpoint())
  async answer(
    @IdParam() id: string,
    @Body() body: CustomerAnswerRequestDto
  ): One<PortalJobResponseDto> {
    return ok(
      await this.customer.answer(id, body),
      body.isConfirmed ? M.CONFIRMED : M.DISPUTED
    );
  }

  @Post('services/documents/:id/items/:key/text')
  @ApiEndpoint(portalItemEndpoint())
  async text(
    @IdParam() id: string,
    @Param('key') key: string,
    @Body() body: ItemTextRequestDto
  ): Doc {
    return ok(await this.customer.sendText(id, key, body.text), M.ITEM_SENT);
  }

  @Post('services/documents/:id/items/:key/file')
  @ApiConsumes('multipart/form-data')
  @ApiEndpoint(portalItemEndpoint())
  async file(
    @IdParam() id: string,
    @Param('key') key: string,
    @Req() request: FastifyRequest
  ): Doc {
    return ok(
      await this.customer.sendFile(id, key, await readFile(request)),
      M.ITEM_SENT
    );
  }

  @Get('threads')
  @ApiEndpoint(portalThreadEndpoint())
  async read(@Query() query: ThreadQueryRequestDto): Thread {
    return ok(await this.customer.readThread(query), M.THREAD_LOADED);
  }

  @Post('threads')
  @ApiEndpoint(portalThreadEndpoint())
  async post(@Body() body: ThreadPostRequestDto): Thread {
    return ok(
      await this.customer.postThread(
        { relatedType: body.relatedType, relatedId: body.relatedId },
        body.body
      ),
      M.THREAD_SENT,
      true
    );
  }
}
