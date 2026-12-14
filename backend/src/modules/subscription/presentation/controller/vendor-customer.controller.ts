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
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { SUBSCRIPTION_MESSAGES } from '../../domain/constant';
import {
  createCustomerEndpoint,
  customerDetailEndpoint,
  issueCustomerInvoiceEndpoint,
  listCustomersEndpoint,
  settleInvoiceEndpoint,
  updateCustomerSubscriptionEndpoint,
  voidInvoiceEndpoint,
} from '../../use-case/config';
import {
  CreateCustomerRequestDto,
  CustomerDetailResponseDto,
  CustomerListItemResponseDto,
  CustomerListQueryRequestDto,
  IssueInvoiceRequestDto,
  ManualPaymentRequestDto,
  SubscriptionInvoiceResponseDto,
  UpdateCustomerSubscriptionRequestDto,
} from '../../use-case/dto';
import { CustomerService } from '../../use-case/service';

type Detail = Promise<UnifiedGetResponse<CustomerDetailResponseDto>>;
type Invoice = Promise<UnifiedGetResponse<SubscriptionInvoiceResponseDto>>;

/** The vendor's customers, their subscriptions and invoices (29.03–29.05). */
@ApiTags('Vendor: customers')
@Controller('vendor')
@CloudOnly()
@Roles(RoleType.ADMIN, RoleType.SUPPORT)
export class VendorCustomerController {
  constructor(private readonly customers: CustomerService) {}

  @Get('customers')
  @ApiEndpoint(listCustomersEndpoint())
  async list(
    @Query() query: CustomerListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<CustomerListItemResponseDto>> {
    const page = await this.customers.findPage(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: SUBSCRIPTION_MESSAGES.CUSTOMERS_LOADED,
    });
  }

  @Post('customers')
  @ApiEndpoint(createCustomerEndpoint())
  async create(@Body() body: CreateCustomerRequestDto): Detail {
    return GetResponseFactory.createGetResponse({
      data: await this.customers.create(body),
      message: SUBSCRIPTION_MESSAGES.CUSTOMER_CREATED,
      status: HttpStatus.CREATED,
    });
  }

  @Get('customers/:tenantId')
  @ApiEndpoint(customerDetailEndpoint())
  async detail(@Param('tenantId', ParseUUIDPipe) tenantId: string): Detail {
    return GetResponseFactory.createGetResponse({
      data: await this.customers.getDetail(tenantId),
      message: SUBSCRIPTION_MESSAGES.CUSTOMER_LOADED,
    });
  }

  @Patch('customers/:tenantId/subscription')
  @ApiEndpoint(updateCustomerSubscriptionEndpoint())
  async updateSubscription(
    @Param('tenantId', ParseUUIDPipe) tenantId: string,
    @Body() body: UpdateCustomerSubscriptionRequestDto
  ): Detail {
    return GetResponseFactory.createGetResponse({
      data: await this.customers.updateSubscription(tenantId, body),
      message: SUBSCRIPTION_MESSAGES.SUBSCRIPTION_SAVED,
    });
  }

  @Post('customers/:tenantId/invoices')
  @ApiEndpoint(issueCustomerInvoiceEndpoint())
  async issueInvoice(
    @Param('tenantId', ParseUUIDPipe) tenantId: string,
    @Body() body: IssueInvoiceRequestDto
  ): Invoice {
    return GetResponseFactory.createGetResponse({
      data: await this.customers.issueInvoice(tenantId, body),
      message: SUBSCRIPTION_MESSAGES.INVOICE_ISSUED,
      status: HttpStatus.CREATED,
    });
  }

  @Post('invoices/:id/paid')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(settleInvoiceEndpoint())
  async settle(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: ManualPaymentRequestDto
  ): Invoice {
    return GetResponseFactory.createGetResponse({
      data: await this.customers.settleInvoice(id, body.note),
      message: SUBSCRIPTION_MESSAGES.INVOICE_PAID,
    });
  }

  @Post('invoices/:id/void')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(voidInvoiceEndpoint())
  async void(@Param('id', ParseUUIDPipe) id: string): Invoice {
    return GetResponseFactory.createGetResponse({
      data: await this.customers.voidInvoice(id),
      message: SUBSCRIPTION_MESSAGES.INVOICE_VOIDED,
    });
  }
}
