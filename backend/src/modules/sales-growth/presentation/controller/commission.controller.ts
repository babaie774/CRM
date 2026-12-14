import { PackageKey, RoleType } from '@modules/base/auth/domain/enum';
import {
  RequirePackage,
  Roles,
} from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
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
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SALES_GROWTH_MESSAGES } from '../../domain/constant';
import {
  addCommissionEndpoint,
  commissionStatusEndpoint,
  listCommissionsEndpoint,
} from '../../use-case/config';
import {
  AddCommissionRequestDto,
  CommissionListQueryRequestDto,
  CommissionResponseDto,
  UpdateCommissionStatusRequestDto,
} from '../../use-case/dto';
import { CommissionService } from '../../use-case/service';

@ApiTags('Sales growth')
@Controller('commissions')
@RequirePackage(PackageKey.MARKETING)
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class CommissionController {
  constructor(private readonly commissions: CommissionService) {}

  @Get()
  @Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
  @ApiEndpoint(listCommissionsEndpoint())
  async list(
    @Query() query: CommissionListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<CommissionResponseDto>> {
    const page = await this.commissions.list(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: SALES_GROWTH_MESSAGES.COMMISSIONS_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(addCommissionEndpoint())
  async add(
    @Body() body: AddCommissionRequestDto
  ): Promise<UnifiedGetResponse<CommissionResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.commissions.add(body),
      message: SALES_GROWTH_MESSAGES.COMMISSION_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id/status')
  @ApiEndpoint(commissionStatusEndpoint())
  async setStatus(
    @IdParam() id: string,
    @Body() body: UpdateCommissionStatusRequestDto
  ): Promise<UnifiedGetResponse<CommissionResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.commissions.setStatus(id, body.status),
      message: SALES_GROWTH_MESSAGES.COMMISSION_UPDATED,
    });
  }
}
