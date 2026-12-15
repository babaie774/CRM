import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CUSTOM_FIELD_MESSAGES } from '../../domain/constant';
import {
  archiveCustomFieldEndpoint,
  createCustomFieldEndpoint,
  getCustomFieldValuesEndpoint,
  listCustomFieldsEndpoint,
  saveCustomFieldLayoutEndpoint,
  saveCustomFieldValuesEndpoint,
  updateCustomFieldEndpoint,
} from '../../use-case/config';
import {
  CreateCustomFieldRequestDto,
  CustomFieldListQueryRequestDto,
  CustomFieldRecordParamsRequestDto,
  CustomFieldResponseDto,
  CustomFieldValuesResponseDto,
  SaveCustomFieldLayoutRequestDto,
  SaveCustomFieldValuesRequestDto,
  UpdateCustomFieldRequestDto,
} from '../../use-case/dto';
import {
  CustomFieldService,
  CustomFieldValueService,
} from '../../use-case/service';

type FieldResponse = Promise<UnifiedGetResponse<CustomFieldResponseDto>>;
type ValuesResponse = Promise<UnifiedGetResponse<CustomFieldValuesResponseDto>>;

@ApiTags('Custom fields')
@Controller()
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class CustomFieldController {
  constructor(
    private readonly fields: CustomFieldService,
    private readonly fieldValues: CustomFieldValueService
  ) {}

  @Get('custom-fields')
  @Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
  @ApiEndpoint(listCustomFieldsEndpoint())
  async list(
    @Query() query: CustomFieldListQueryRequestDto
  ): Promise<UnifiedGetResponse<CustomFieldResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.fields.findForEntity(query),
      message: CUSTOM_FIELD_MESSAGES.LIST_LOADED,
    });
  }

  @Post('custom-fields')
  @ApiEndpoint(createCustomFieldEndpoint())
  async create(@Body() body: CreateCustomFieldRequestDto): FieldResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.fields.create(body),
      message: CUSTOM_FIELD_MESSAGES.SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put('custom-fields/layout')
  @ApiEndpoint(saveCustomFieldLayoutEndpoint())
  async saveLayout(
    @Body() body: SaveCustomFieldLayoutRequestDto
  ): Promise<UnifiedGetResponse<CustomFieldResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.fields.saveLayout(body),
      message: CUSTOM_FIELD_MESSAGES.LAYOUT_SAVED,
    });
  }

  @Put('custom-fields/:id')
  @ApiEndpoint(updateCustomFieldEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: UpdateCustomFieldRequestDto
  ): FieldResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.fields.update(id, body),
      message: CUSTOM_FIELD_MESSAGES.SAVED,
    });
  }

  @Post('custom-fields/:id/archive')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(archiveCustomFieldEndpoint())
  async archive(@IdParam() id: string): FieldResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.fields.setArchived(id, true),
      message: CUSTOM_FIELD_MESSAGES.ARCHIVED,
    });
  }

  @Post('custom-fields/:id/restore')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(archiveCustomFieldEndpoint())
  async restore(@IdParam() id: string): FieldResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.fields.setArchived(id, false),
      message: CUSTOM_FIELD_MESSAGES.RESTORED,
    });
  }

  @Get('custom-field-values/:entityType/:entityId')
  @Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
  @ApiEndpoint(getCustomFieldValuesEndpoint())
  async getValues(
    @Param() record: CustomFieldRecordParamsRequestDto
  ): ValuesResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.fieldValues.get(record),
      message: CUSTOM_FIELD_MESSAGES.VALUES_LOADED,
    });
  }

  @Put('custom-field-values/:entityType/:entityId')
  @Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
  @ApiEndpoint(saveCustomFieldValuesEndpoint())
  async saveValues(
    @Param() record: CustomFieldRecordParamsRequestDto,
    @Body() body: SaveCustomFieldValuesRequestDto
  ): ValuesResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.fieldValues.save(record, body),
      message: CUSTOM_FIELD_MESSAGES.VALUES_SAVED,
    });
  }
}
