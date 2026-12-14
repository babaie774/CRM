import { RoleType } from '@modules/base/auth/domain/enum';
import { CloudOnly, Roles } from '@modules/base/auth/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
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
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SUBSCRIPTION_MESSAGES } from '../../domain/constant';
import { listPlansEndpoint, savePlanEndpoint } from '../../use-case/config';
import {
  CreatePlanRequestDto,
  PlanResponseDto,
  UpdatePlanRequestDto,
} from '../../use-case/dto';
import { SubscriptionPlanService } from '../../use-case/service';

/** Plans and prices (29.01). */
@ApiTags('Vendor: plans')
@Controller('vendor/plans')
@CloudOnly()
export class VendorPlanController {
  constructor(private readonly plans: SubscriptionPlanService) {}

  @Get()
  @Roles(RoleType.ADMIN, RoleType.SUPPORT)
  @ApiEndpoint(listPlansEndpoint())
  async list(): Promise<UnifiedGetResponse<PlanResponseDto[]>> {
    const plans = await this.plans.findAll(false);
    return GetResponseFactory.createGetResponse({
      data: plans.map(plan => PlanResponseDto.fromEntity(plan)),
      message: SUBSCRIPTION_MESSAGES.PLANS_LOADED,
    });
  }

  @Post()
  @Roles(RoleType.ADMIN)
  @ApiEndpoint(savePlanEndpoint())
  async create(
    @Body() body: CreatePlanRequestDto
  ): Promise<UnifiedGetResponse<PlanResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: PlanResponseDto.fromEntity(await this.plans.create(body)),
      message: SUBSCRIPTION_MESSAGES.PLAN_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Patch(':id')
  @Roles(RoleType.ADMIN)
  @ApiEndpoint(savePlanEndpoint())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdatePlanRequestDto
  ): Promise<UnifiedGetResponse<PlanResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: PlanResponseDto.fromEntity(await this.plans.update(id, body)),
      message: SUBSCRIPTION_MESSAGES.PLAN_SAVED,
    });
  }
}
