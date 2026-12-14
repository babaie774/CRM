import {
  TENANT_ROLES,
  TENANT_WIDE_ROLES,
} from '@modules/base/auth/domain/constant';
import { AccessAction, AccessSection } from '@modules/base/auth/domain/enum';
import {
  Roles,
  AccessArea,
  AccessDoes,
} from '@modules/base/auth/presentation/decorator';
import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';
import {
  UnifiedGetResponse,
  UnifiedPaginatedResponse,
} from '@modules/base/response/domain/interface';
import {
  GetResponseFactory,
  PaginatedResponseFactory,
} from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CONTACT_MESSAGES } from '../../domain/constant';
import {
  bulkContactEndpoint,
  createContactEndpoint,
  deleteContactEndpoint,
  deleteRelationEndpoint,
  duplicatesEndpoint,
  exportContactsEndpoint,
  getContactEndpoint,
  importContactsEndpoint,
  listContactsEndpoint,
  mergeContactEndpoint,
  relationsEndpoint,
  restoreContactEndpoint,
  saveRelationEndpoint,
  tagsEndpoint,
  trashContactsEndpoint,
  updateContactEndpoint,
} from '../../use-case/config';
import {
  ContactBulkRequestDto,
  ContactBulkResultResponseDto,
  ContactDuplicateQueryRequestDto,
  ContactImportRequestDto,
  ContactImportResultResponseDto,
  ContactListQueryRequestDto,
  ContactRelationResponseDto,
  ContactResponseDto,
  CreateContactRequestDto,
  MergeContactRequestDto,
  SaveContactRelationRequestDto,
  SaveContactRequestDto,
} from '../../use-case/dto';
import {
  ContactBulkService,
  ContactCommandService,
  ContactQueryService,
  ContactRelationService,
} from '../../use-case/service';

const TENANT_STAFF = TENANT_ROLES;
const TENANT_MANAGERS = TENANT_WIDE_ROLES;

@ApiTags('Contacts')
@Controller('contacts')
@AccessArea(AccessSection.CONTACTS)
@Roles(...TENANT_STAFF)
export class ContactController {
  constructor(
    private readonly commands: ContactCommandService,
    private readonly queries: ContactQueryService,
    private readonly bulk: ContactBulkService,
    private readonly relations: ContactRelationService
  ) {}

  @Get()
  @ApiEndpoint(listContactsEndpoint())
  async list(
    @Query() query: ContactListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<ContactResponseDto>> {
    const page = await this.queries.findPage(query, query.toPageRequest());
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: CONTACT_MESSAGES.LIST_LOADED,
    });
  }

  @Get('tags')
  @ApiEndpoint(tagsEndpoint())
  async tags(): Promise<UnifiedGetResponse<string[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.queries.findTags(),
      message: CONTACT_MESSAGES.TAGS_LOADED,
    });
  }

  @Get('duplicates')
  @ApiEndpoint(duplicatesEndpoint())
  async duplicates(
    @Query() query: ContactDuplicateQueryRequestDto
  ): Promise<UnifiedGetResponse<ContactResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.queries.findDuplicates(query),
      message: CONTACT_MESSAGES.DUPLICATES_LOADED,
    });
  }

  @Get('trash')
  @ApiEndpoint(trashContactsEndpoint())
  async trash(
    @Query() query: PageQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<ContactResponseDto>> {
    const page = await this.queries.findDeletedPage(query.toPageRequest());
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: CONTACT_MESSAGES.LIST_LOADED,
    });
  }

  @Get('export')
  @AccessDoes(AccessAction.EXPORT)
  @Roles(...TENANT_MANAGERS)
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="contacts.csv"')
  @ApiEndpoint(exportContactsEndpoint())
  export(@Query() query: ContactListQueryRequestDto): Promise<string> {
    return this.queries.exportCsv(query);
  }

  @Post('bulk')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(bulkContactEndpoint())
  async bulkAction(
    @Body() body: ContactBulkRequestDto
  ): Promise<UnifiedGetResponse<ContactBulkResultResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.bulk.apply(body),
      message: CONTACT_MESSAGES.BULK_DONE,
    });
  }

  @Post('import')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(importContactsEndpoint())
  async importRows(
    @Body() body: ContactImportRequestDto
  ): Promise<UnifiedGetResponse<ContactImportResultResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.bulk.importRows(body),
      message: CONTACT_MESSAGES.IMPORT_DONE,
    });
  }

  @Get(':id')
  @ApiEndpoint(getContactEndpoint())
  async get(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<ContactResponseDto>> {
    const contact = await this.commands.getById(id);
    return GetResponseFactory.createGetResponse({
      data: await this.queries.findOne(contact),
      message: CONTACT_MESSAGES.LOADED,
    });
  }

  @Post()
  @ApiEndpoint(createContactEndpoint())
  async create(
    @Body() body: CreateContactRequestDto
  ): Promise<UnifiedGetResponse<ContactResponseDto>> {
    const contact = await this.commands.create(body);
    return GetResponseFactory.createGetResponse({
      data: await this.queries.findOne(contact),
      message: CONTACT_MESSAGES.CREATED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @ApiEndpoint(updateContactEndpoint())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: SaveContactRequestDto
  ): Promise<UnifiedGetResponse<ContactResponseDto>> {
    const contact = await this.commands.update(id, body);
    return GetResponseFactory.createGetResponse({
      data: await this.queries.findOne(contact),
      message: CONTACT_MESSAGES.UPDATED,
    });
  }

  @Delete(':id')
  @ApiEndpoint(deleteContactEndpoint())
  async remove(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.commands.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: CONTACT_MESSAGES.DELETED,
    });
  }

  @Post(':id/restore')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(restoreContactEndpoint())
  async restore(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.commands.restore(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: CONTACT_MESSAGES.RESTORED,
    });
  }

  @Post(':id/merge')
  @HttpCode(HttpStatus.OK)
  @Roles(...TENANT_MANAGERS)
  @ApiEndpoint(mergeContactEndpoint())
  async merge(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: MergeContactRequestDto
  ): Promise<UnifiedGetResponse<ContactResponseDto>> {
    const contact = await this.commands.merge(id, body.sourceId);
    return GetResponseFactory.createGetResponse({
      data: await this.queries.findOne(contact),
      message: CONTACT_MESSAGES.MERGED,
    });
  }

  @Get(':id/relations')
  @ApiEndpoint(relationsEndpoint())
  async listRelations(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<ContactRelationResponseDto[]>> {
    await this.commands.getById(id);
    return GetResponseFactory.createGetResponse({
      data: await this.relations.findForContact(id),
      message: CONTACT_MESSAGES.RELATIONS_LOADED,
    });
  }

  @Post(':id/relations')
  @ApiEndpoint(saveRelationEndpoint())
  async addRelation(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: SaveContactRelationRequestDto
  ): Promise<UnifiedGetResponse<null>> {
    await this.relations.create(id, body);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: CONTACT_MESSAGES.RELATION_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Delete('relations/:relationId')
  @ApiEndpoint(deleteRelationEndpoint())
  async removeRelation(
    @Param('relationId', ParseUUIDPipe) relationId: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.relations.remove(relationId);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: CONTACT_MESSAGES.RELATION_DELETED,
    });
  }
}
