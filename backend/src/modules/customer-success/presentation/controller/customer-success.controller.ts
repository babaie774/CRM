import { RoleType } from '@modules/base/auth/domain/enum';
import { CloudOnly, Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { Many, ok, okPage, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CUSTOMER_SUCCESS_MESSAGES as M } from '../../domain/constant';
import {
  customerUsageEndpoint,
  followUpDoneEndpoint,
  followUpsEndpoint,
  staffEndpoint,
  successOwnerEndpoint,
} from '../../use-case/config';
import {
  CustomerUsageResponseDto,
  FollowUpQueryRequestDto,
  FollowUpResponseDto,
  StaffMemberResponseDto,
  SuccessOwnerRequestDto,
} from '../../use-case/dto';
import {
  CustomerSuccessService,
  CustomerUsageService,
} from '../../use-case/service';

/** Customer success in the vendor panel (29.05). */
@ApiTags('Vendor: customer success')
@Controller('vendor')
@CloudOnly()
@Roles(RoleType.ADMIN, RoleType.SUPPORT)
export class CustomerSuccessController {
  constructor(
    private readonly usage: CustomerUsageService,
    private readonly success: CustomerSuccessService
  ) {}

  @Get('customers/:tenantId/usage')
  @ApiEndpoint(customerUsageEndpoint())
  async customerUsage(
    @Param('tenantId', ParseUUIDPipe) tenantId: string
  ): One<CustomerUsageResponseDto> {
    return ok(await this.usage.forCustomer(tenantId), M.USAGE_LOADED);
  }

  @Put('customers/:tenantId/success-owner')
  @ApiEndpoint(successOwnerEndpoint())
  async setOwner(
    @Param('tenantId', ParseUUIDPipe) tenantId: string,
    @Body() body: SuccessOwnerRequestDto
  ): One<null> {
    await this.success.setOwner(tenantId, body.userId ?? null);
    return ok(null, M.OWNER_SAVED);
  }

  @Get('follow-ups')
  @ApiEndpoint(followUpsEndpoint())
  async followUps(
    @Query() query: FollowUpQueryRequestDto
  ): Many<FollowUpResponseDto> {
    return okPage(await this.success.followUps(query), M.FOLLOW_UPS_LOADED);
  }

  @Post('follow-ups/:id/done')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(followUpDoneEndpoint())
  async done(@IdParam() id: string): One<FollowUpResponseDto> {
    return ok(await this.success.markDone(id), M.FOLLOW_UP_DONE);
  }

  @Get('staff')
  @ApiEndpoint(staffEndpoint())
  async staff(): One<StaffMemberResponseDto[]> {
    return ok(await this.success.staff(), M.STAFF_LOADED);
  }
}
