import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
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
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { FINANCE_MESSAGES } from '../../domain/constant';
import {
  cancelTaxEndpoint,
  checkTaxEndpoint,
  invoiceTaxEndpoint,
  listTaxEndpoint,
  sendTaxEndpoint,
} from '../../use-case/config';
import {
  TaxQueryRequestDto,
  TaxSubmissionResponseDto,
} from '../../use-case/dto';
import { TaxSubmissionService } from '../../use-case/service';

type SubmissionResponse = Promise<UnifiedGetResponse<TaxSubmissionResponseDto>>;

/** The tax system (18.18). */
@ApiTags('Finance')
@Controller('finance/tax')
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class TaxController {
  constructor(private readonly tax: TaxSubmissionService) {}

  @Get('submissions')
  @ApiEndpoint(listTaxEndpoint())
  async list(
    @Query() query: TaxQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<TaxSubmissionResponseDto>> {
    const page = await this.tax.findPage(
      { status: query.status, invoiceId: query.invoiceId },
      query.toPageRequest()
    );
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: FINANCE_MESSAGES.TAX_LOADED,
    });
  }

  @Get('invoices/:invoiceId')
  @ApiEndpoint(invoiceTaxEndpoint())
  async forInvoice(
    @Param('invoiceId', ParseUUIDPipe) invoiceId: string
  ): Promise<UnifiedGetResponse<TaxSubmissionResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.tax.findForInvoice(invoiceId),
      message: FINANCE_MESSAGES.TAX_LOADED,
    });
  }

  @Post('invoices/:invoiceId/send')
  @ApiEndpoint(sendTaxEndpoint())
  async send(
    @Param('invoiceId', ParseUUIDPipe) invoiceId: string
  ): SubmissionResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.tax.send(invoiceId),
      message: FINANCE_MESSAGES.TAX_QUEUED,
      status: HttpStatus.CREATED,
    });
  }

  @Post('invoices/:invoiceId/cancel')
  @ApiEndpoint(cancelTaxEndpoint())
  async cancel(
    @Param('invoiceId', ParseUUIDPipe) invoiceId: string
  ): SubmissionResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.tax.cancel(invoiceId),
      message: FINANCE_MESSAGES.TAX_QUEUED,
      status: HttpStatus.CREATED,
    });
  }

  @Post('submissions/:id/check')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(checkTaxEndpoint())
  async check(@IdParam() id: string): SubmissionResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.tax.check(id),
      message: FINANCE_MESSAGES.TAX_CHECKED,
    });
  }
}
