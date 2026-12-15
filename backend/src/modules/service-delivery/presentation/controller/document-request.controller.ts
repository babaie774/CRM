import { IdParam } from '@modules/base/core/presentation/decorator';
import { Many, ok, okPage, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SERVICE_DELIVERY_MESSAGES as M } from '../../domain/constant';
import {
  createDocumentEndpoint,
  getDocumentEndpoint,
  listDocumentsEndpoint,
  postThreadEndpoint,
  readThreadEndpoint,
  reviewItemEndpoint,
} from '../../use-case/config';
import {
  CreateDocumentRequestDto,
  DocumentQueryRequestDto,
  DocumentResponseDto,
  ReviewItemRequestDto,
  ThreadMessageResponseDto,
  ThreadPostRequestDto,
  ThreadQueryRequestDto,
} from '../../use-case/dto';
import {
  DocumentRequestService,
  RecordThreadService,
} from '../../use-case/service';

type Doc = One<DocumentResponseDto>;
type Thread = One<ThreadMessageResponseDto[]>;

@ApiTags('Service delivery')
@Controller('document-requests')
export class DocumentRequestController {
  constructor(private readonly documents: DocumentRequestService) {}

  @Get()
  @ApiEndpoint(listDocumentsEndpoint())
  async list(
    @Query() query: DocumentQueryRequestDto
  ): Many<DocumentResponseDto> {
    return okPage(await this.documents.list(query), M.DOCUMENTS_LOADED);
  }

  @Post()
  @ApiEndpoint(createDocumentEndpoint())
  async create(@Body() body: CreateDocumentRequestDto): Doc {
    return ok(await this.documents.create(body), M.DOCUMENT_SAVED, true);
  }

  @Get(':id')
  @ApiEndpoint(getDocumentEndpoint())
  async get(@IdParam() id: string): Doc {
    return ok(await this.documents.get(id), M.DOCUMENT_LOADED);
  }

  @Post(':id/items/:key/review')
  @ApiEndpoint(reviewItemEndpoint())
  async review(
    @IdParam() id: string,
    @Param('key') key: string,
    @Body() body: ReviewItemRequestDto
  ): Doc {
    return ok(await this.documents.review(id, key, body), M.ITEM_REVIEWED);
  }
}

@ApiTags('Service delivery')
@Controller('record-threads')
export class RecordThreadController {
  constructor(private readonly threads: RecordThreadService) {}

  @Get()
  @ApiEndpoint(readThreadEndpoint())
  async read(@Query() query: ThreadQueryRequestDto): Thread {
    return ok(await this.threads.staffRead(query), M.THREAD_LOADED);
  }

  @Post()
  @ApiEndpoint(postThreadEndpoint())
  async post(@Body() body: ThreadPostRequestDto): Thread {
    return ok(
      await this.threads.staffPost(
        { relatedType: body.relatedType, relatedId: body.relatedId },
        body.body
      ),
      M.THREAD_SENT,
      true
    );
  }
}
