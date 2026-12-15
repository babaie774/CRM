import { RoleType, AccessSection } from '@modules/base/auth/domain/enum';
import { Roles, AccessArea } from '@modules/base/auth/presentation/decorator';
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
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { INVOICE_MESSAGES } from '../../domain/constant';
import {
  cancelInvoiceEndpoint,
  convertQuoteEndpoint,
  getInvoiceEndpoint,
  invoiceItemsEndpoint,
  invoicePaymentsEndpoint,
  invoiceSummaryEndpoint,
  issueInvoiceEndpoint,
  approveDiscountEndpoint,
  listInstallmentsEndpoint,
  listInvoicesEndpoint,
  planInstallmentsEndpoint,
  quoteStatusEndpoint,
  reviseQuoteEndpoint,
  saveInvoiceEndpoint,
} from '../../use-case/config';
import {
  CancelInvoiceRequestDto,
  InstallmentPlanRequestDto,
  InstallmentResponseDto,
  InvoiceItemResponseDto,
  InvoiceListQueryRequestDto,
  InvoicePaymentResponseDto,
  InvoiceResponseDto,
  InvoiceSummaryResponseDto,
  QuoteStatusRequestDto,
  SaveInvoiceRequestDto,
} from '../../use-case/dto';
import { InstallmentService, InvoiceService } from '../../use-case/service';

type InvoiceResponse = Promise<UnifiedGetResponse<InvoiceResponseDto>>;

@ApiTags('Invoices')
@Controller('invoices')
@AccessArea(AccessSection.INVOICES)
@Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
export class InvoiceController {
  constructor(
    private readonly invoices: InvoiceService,
    private readonly installments: InstallmentService
  ) {}

  @Get()
  @ApiEndpoint(listInvoicesEndpoint())
  async list(
    @Query() query: InvoiceListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<InvoiceResponseDto>> {
    const page = await this.invoices.findPage(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: INVOICE_MESSAGES.LIST_LOADED,
    });
  }

  @Get('summary')
  @ApiEndpoint(invoiceSummaryEndpoint())
  async summary(): Promise<UnifiedGetResponse<InvoiceSummaryResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.invoices.summarize(),
      message: INVOICE_MESSAGES.SUMMARY_LOADED,
    });
  }

  @Get(':id')
  @ApiEndpoint(getInvoiceEndpoint())
  async getOne(@Param('id', ParseUUIDPipe) id: string): InvoiceResponse {
    return this.respond(
      await this.invoices.getOne(id),
      INVOICE_MESSAGES.LOADED
    );
  }

  @Get(':id/items')
  @ApiEndpoint(invoiceItemsEndpoint())
  async items(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<InvoiceItemResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.invoices.findItems(id),
      message: INVOICE_MESSAGES.LOADED,
    });
  }

  @Get(':id/payments')
  @ApiEndpoint(invoicePaymentsEndpoint())
  async payments(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<InvoicePaymentResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.invoices.findPayments(id),
      message: INVOICE_MESSAGES.PAYMENT_LIST_LOADED,
    });
  }

  @Get(':id/installments')
  @ApiEndpoint(listInstallmentsEndpoint())
  async listInstallments(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<InstallmentResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.installments.findForInvoice(id),
      message: INVOICE_MESSAGES.INSTALLMENTS_LOADED,
    });
  }

  @Put(':id/installments')
  @ApiEndpoint(planInstallmentsEndpoint())
  async planInstallments(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: InstallmentPlanRequestDto
  ): Promise<UnifiedGetResponse<InstallmentResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.installments.plan(id, body),
      message: INVOICE_MESSAGES.INSTALLMENTS_SAVED,
    });
  }

  @Post()
  @ApiEndpoint(saveInvoiceEndpoint())
  async create(@Body() body: SaveInvoiceRequestDto): InvoiceResponse {
    return this.respond(
      await this.invoices.create(body),
      INVOICE_MESSAGES.CREATED,
      HttpStatus.CREATED
    );
  }

  @Put(':id')
  @ApiEndpoint(saveInvoiceEndpoint())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: SaveInvoiceRequestDto
  ): InvoiceResponse {
    return this.respond(
      await this.invoices.update(id, body),
      INVOICE_MESSAGES.UPDATED
    );
  }

  @Post(':id/issue')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(issueInvoiceEndpoint())
  async issue(@Param('id', ParseUUIDPipe) id: string): InvoiceResponse {
    return this.respond(await this.invoices.issue(id), INVOICE_MESSAGES.ISSUED);
  }

  @Post(':id/approve-discount')
  @HttpCode(HttpStatus.OK)
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(approveDiscountEndpoint())
  async approveDiscount(
    @Param('id', ParseUUIDPipe) id: string
  ): InvoiceResponse {
    return this.respond(
      await this.invoices.approveDiscount(id),
      INVOICE_MESSAGES.DISCOUNT_APPROVED
    );
  }

  @Patch(':id/quote-status')
  @ApiEndpoint(quoteStatusEndpoint())
  async quoteStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: QuoteStatusRequestDto
  ): InvoiceResponse {
    return this.respond(
      await this.invoices.setQuoteStatus(id, body.status),
      INVOICE_MESSAGES.STATUS_CHANGED
    );
  }

  @Post(':id/convert')
  @ApiEndpoint(convertQuoteEndpoint())
  async convert(@Param('id', ParseUUIDPipe) id: string): InvoiceResponse {
    return this.respond(
      await this.invoices.convert(id),
      INVOICE_MESSAGES.CONVERTED,
      HttpStatus.CREATED
    );
  }

  @Post(':id/revise')
  @ApiEndpoint(reviseQuoteEndpoint())
  async revise(@Param('id', ParseUUIDPipe) id: string): InvoiceResponse {
    return this.respond(
      await this.invoices.revise(id),
      INVOICE_MESSAGES.REVISED,
      HttpStatus.CREATED
    );
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(cancelInvoiceEndpoint())
  async cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: CancelInvoiceRequestDto
  ): InvoiceResponse {
    return this.respond(
      await this.invoices.cancel(id, body.reason),
      INVOICE_MESSAGES.CANCELLED
    );
  }

  private respond(
    data: InvoiceResponseDto,
    message: string,
    status = HttpStatus.OK
  ): UnifiedGetResponse<InvoiceResponseDto> {
    return GetResponseFactory.createGetResponse({ data, message, status });
  }
}
