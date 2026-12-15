import { RoleType } from '@modules/base/auth/domain/enum';
import { CloudOnly, Roles } from '@modules/base/auth/presentation/decorator';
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
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { TENANT_MESSAGES } from '../../domain/constant';
import {
  createTenantEndpoint,
  listTenantsEndpoint,
  updateTenantEndpoint,
} from '../../use-case/config';
import {
  CreateTenantRequestDto,
  TenantListQueryRequestDto,
  TenantResponseDto,
  UpdateTenantRequestDto,
} from '../../use-case/dto';
import { TenantService } from '../../use-case/service';

@ApiTags('Tenant (support)')
@Controller('tenants')
@CloudOnly()
export class TenantSupportController {
  constructor(private readonly tenants: TenantService) {}

  @Post('support')
  @Roles(RoleType.ADMIN, RoleType.SUPPORT)
  @ApiEndpoint(createTenantEndpoint())
  async create(
    @Body() body: CreateTenantRequestDto
  ): Promise<UnifiedGetResponse<TenantResponseDto>> {
    const tenant = await this.tenants.create(body);
    return GetResponseFactory.createGetResponse({
      data: TenantResponseDto.fromEntity(tenant),
      message: TENANT_MESSAGES.CREATED,
      status: HttpStatus.CREATED,
    });
  }

  @Get('support')
  @Roles(RoleType.ADMIN, RoleType.SUPPORT)
  @ApiEndpoint(listTenantsEndpoint())
  async list(
    @Query() query: TenantListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<TenantResponseDto>> {
    const page = await this.tenants.findPage(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items.map(item => TenantResponseDto.fromEntity(item)),
      message: TENANT_MESSAGES.LIST_LOADED,
    });
  }

  @Patch(':id/support')
  @Roles(RoleType.ADMIN, RoleType.SUPPORT)
  @ApiEndpoint(updateTenantEndpoint())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateTenantRequestDto
  ): Promise<UnifiedGetResponse<TenantResponseDto>> {
    const tenant = await this.tenants.update(id, body);
    return GetResponseFactory.createGetResponse({
      data: TenantResponseDto.fromEntity(tenant),
      message: TENANT_MESSAGES.UPDATED,
    });
  }
}
