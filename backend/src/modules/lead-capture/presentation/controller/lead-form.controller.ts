import { PackageKey, RoleType } from '@modules/base/auth/domain/enum';
import {
  RequirePackage,
  Roles,
} from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { LEAD_FORM_MESSAGES } from '../../domain/constant';
import {
  deleteLeadFormEndpoint,
  listLeadFormsEndpoint,
  rotateLeadFormEndpoint,
  saveLeadFormEndpoint,
} from '../../use-case/config';
import {
  LeadFormResponseDto,
  SaveLeadFormRequestDto,
} from '../../use-case/dto';
import { LeadFormService } from '../../use-case/service';

type FormResponse = Promise<UnifiedGetResponse<LeadFormResponseDto>>;

@ApiTags('Web forms')
@Controller('lead-forms')
@RequirePackage(PackageKey.MARKETING)
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class LeadFormController {
  constructor(private readonly forms: LeadFormService) {}

  @Get()
  @ApiEndpoint(listLeadFormsEndpoint())
  async list(): Promise<UnifiedGetResponse<LeadFormResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.forms.findAll(),
      message: LEAD_FORM_MESSAGES.LIST_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(saveLeadFormEndpoint())
  async create(@Body() body: SaveLeadFormRequestDto): FormResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.forms.create(body),
      message: LEAD_FORM_MESSAGES.SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @ApiEndpoint(saveLeadFormEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveLeadFormRequestDto
  ): FormResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.forms.update(id, body),
      message: LEAD_FORM_MESSAGES.SAVED,
    });
  }

  @Post(':id/rotate-token')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(rotateLeadFormEndpoint())
  async rotate(@IdParam() id: string): FormResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.forms.rotateToken(id),
      message: LEAD_FORM_MESSAGES.TOKEN_ROTATED,
    });
  }

  @Delete(':id')
  @ApiEndpoint(deleteLeadFormEndpoint())
  async remove(@IdParam() id: string): Promise<UnifiedGetResponse<null>> {
    await this.forms.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: LEAD_FORM_MESSAGES.DELETED,
    });
  }
}
