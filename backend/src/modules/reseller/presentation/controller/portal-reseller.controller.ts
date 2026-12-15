import { Public } from '@modules/base/auth/presentation/decorator';
import { Many, ok, okPage, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';
import { PortalAuthGuard } from '@modules/portal/presentation/guard';

import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { RESELLER_MESSAGES as M } from '../../domain/constant';
import {
  portalResellerCustomersEndpoint,
  portalResellerInvoicesEndpoint,
  portalResellerStatusEndpoint,
  portalResellerSummaryEndpoint,
} from '../../use-case/config';
import {
  ResellerCustomerResponseDto,
  ResellerInvoiceQueryRequestDto,
  ResellerInvoiceResponseDto,
  ResellerRangeRequestDto,
  ResellerStatusResponseDto,
  ResellerSummaryResponseDto,
} from '../../use-case/dto';
import { ResellerPortalService } from '../../use-case/service';

/** The reseller's portal pages; nothing here trusts a staff session. */
@ApiTags('Portal reseller')
@Controller('portal/reseller')
@Public()
@UseGuards(PortalAuthGuard)
export class PortalResellerController {
  constructor(private readonly portal: ResellerPortalService) {}

  @Get('status')
  @ApiEndpoint(portalResellerStatusEndpoint())
  async status(): One<ResellerStatusResponseDto> {
    return ok({ isReseller: await this.portal.isReseller() }, M.STATUS_LOADED);
  }

  @Get('summary')
  @ApiEndpoint(portalResellerSummaryEndpoint())
  async summary(
    @Query() query: ResellerRangeRequestDto
  ): One<ResellerSummaryResponseDto> {
    return ok(await this.portal.summary(query), M.SUMMARY_LOADED);
  }

  @Get('customers')
  @ApiEndpoint(portalResellerCustomersEndpoint())
  async customers(): One<ResellerCustomerResponseDto[]> {
    return ok(await this.portal.customers(), M.CUSTOMERS_LOADED);
  }

  @Get('invoices')
  @ApiEndpoint(portalResellerInvoicesEndpoint())
  async invoices(
    @Query() query: ResellerInvoiceQueryRequestDto
  ): Many<ResellerInvoiceResponseDto> {
    return okPage(await this.portal.invoices(query), M.INVOICES_LOADED);
  }
}
