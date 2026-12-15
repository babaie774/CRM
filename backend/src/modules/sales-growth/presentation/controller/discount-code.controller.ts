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
  HttpCode,
  HttpStatus,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SALES_GROWTH_MESSAGES } from '../../domain/constant';
import { DiscountStatus } from '../../domain/enum';
import {
  archiveCodeEndpoint,
  checkCodeEndpoint,
  createCodeEndpoint,
  decideCodeEndpoint,
  listCodesEndpoint,
  redeemCodeEndpoint,
} from '../../use-case/config';
import {
  CheckDiscountRequestDto,
  CreateDiscountCodeRequestDto,
  DiscountCheckResponseDto,
  DiscountCodeResponseDto,
  DiscountListQueryRequestDto,
  RedeemDiscountRequestDto,
} from '../../use-case/dto';
import { DiscountCodeService } from '../../use-case/service';

type CodeResponse = Promise<UnifiedGetResponse<DiscountCodeResponseDto>>;
type CheckResponse = Promise<UnifiedGetResponse<DiscountCheckResponseDto>>;

@ApiTags('Sales growth')
@Controller('discount-codes')
@RequirePackage(PackageKey.MARKETING)
@Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
export class DiscountCodeController {
  constructor(private readonly codes: DiscountCodeService) {}

  @Get()
  @ApiEndpoint(listCodesEndpoint())
  async list(
    @Query() query: DiscountListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<DiscountCodeResponseDto>> {
    const page = await this.codes.list(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: SALES_GROWTH_MESSAGES.CODES_LOADED,
    });
  }

  @Post()
  @ApiEndpoint(createCodeEndpoint())
  async create(@Body() body: CreateDiscountCodeRequestDto): CodeResponse {
    const code = await this.codes.create(body);
    return GetResponseFactory.createGetResponse({
      data: code,
      message:
        code.status === DiscountStatus.PENDING
          ? SALES_GROWTH_MESSAGES.CODE_PENDING
          : SALES_GROWTH_MESSAGES.CODE_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Post('check')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(checkCodeEndpoint())
  async check(@Body() body: CheckDiscountRequestDto): CheckResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.codes.check(body),
      message: SALES_GROWTH_MESSAGES.CODE_CHECKED,
    });
  }

  @Post('redeem')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(redeemCodeEndpoint())
  async redeem(@Body() body: RedeemDiscountRequestDto): CheckResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.codes.redeem(body),
      message: SALES_GROWTH_MESSAGES.CODE_REDEEMED,
    });
  }

  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(decideCodeEndpoint())
  async approve(@IdParam() id: string): CodeResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.codes.decide(id, true),
      message: SALES_GROWTH_MESSAGES.CODE_APPROVED,
    });
  }

  @Post(':id/reject')
  @HttpCode(HttpStatus.OK)
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(decideCodeEndpoint())
  async reject(@IdParam() id: string): CodeResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.codes.decide(id, false),
      message: SALES_GROWTH_MESSAGES.CODE_REJECTED,
    });
  }

  @Post(':id/archive')
  @HttpCode(HttpStatus.OK)
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(archiveCodeEndpoint())
  async archive(@IdParam() id: string): CodeResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.codes.archive(id),
      message: SALES_GROWTH_MESSAGES.CODE_ARCHIVED,
    });
  }
}
