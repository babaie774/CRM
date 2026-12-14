import { PackageKey, RoleType } from '@modules/base/auth/domain/enum';
import {
  RequirePackage,
  Roles,
} from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { Page } from '@modules/base/repository/domain/interface';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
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
  ): Promise<UnifiedGetResponse<Page<CommissionResponseDto>>> {
    return GetResponseFactory.createGetResponse({
      data: await this.commissions.list(query),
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
