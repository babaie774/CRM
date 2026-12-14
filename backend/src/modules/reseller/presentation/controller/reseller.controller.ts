import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { PackageKey } from '@modules/base/auth/domain/enum';
import {
  RequirePackage,
  Roles,
} from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { Many, ok, okPage, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { RESELLER_MESSAGES as M } from '../../domain/constant';
import {
  assignCustomerEndpoint,
  contactResellerEndpoint,
  listResellersEndpoint,
  releaseCustomerEndpoint,
  resellerCustomersEndpoint,
  resellerInvoicesEndpoint,
  resellerSummaryEndpoint,
  saveResellerEndpoint,
} from '../../use-case/config';
import {
  AssignCustomerRequestDto,
  ContactResellerResponseDto,
  ResellerCustomerResponseDto,
  ResellerInvoiceQueryRequestDto,
  ResellerInvoiceResponseDto,
  ResellerRangeRequestDto,
  ResellerResponseDto,
  ResellerSummaryResponseDto,
  SaveResellerRequestDto,
} from '../../use-case/dto';
import { ResellerService } from '../../use-case/service';

type Customers = One<ResellerCustomerResponseDto[]>;
type Saved = One<ResellerResponseDto>;

@ApiTags('Resellers')
@Controller('resellers')
@RequirePackage(PackageKey.MARKETING)
export class ResellerController {
  constructor(private readonly resellers: ResellerService) {}

  @Get()
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(listResellersEndpoint())
  async list(): One<ResellerResponseDto[]> {
    return ok(await this.resellers.list(), M.LIST_LOADED);
  }

  @Post()
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(saveResellerEndpoint())
  async create(@Body() body: SaveResellerRequestDto): Saved {
    return ok(await this.resellers.save(null, body), M.SAVED, true);
  }

  @Put(':id')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(saveResellerEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveResellerRequestDto
  ): Saved {
    return ok(await this.resellers.save(id, body), M.SAVED);
  }

  @Get('contacts/:id')
  @ApiEndpoint(contactResellerEndpoint())
  async ofContact(@IdParam() id: string): One<ContactResellerResponseDto> {
    return ok(await this.resellers.ofContact(id), M.LINK_LOADED);
  }

  @Delete('customers/:id')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(releaseCustomerEndpoint())
  async release(@IdParam() id: string): One<null> {
    await this.resellers.release(id);
    return ok(null, M.CUSTOMER_RELEASED);
  }

  @Get(':id/customers')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(resellerCustomersEndpoint())
  async customers(@IdParam() id: string): Customers {
    return ok(await this.resellers.customers(id), M.CUSTOMERS_LOADED);
  }

  @Post(':id/customers')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(assignCustomerEndpoint())
  async assign(
    @IdParam() id: string,
    @Body() body: AssignCustomerRequestDto
  ): Customers {
    return ok(await this.resellers.assign(id, body), M.CUSTOMER_ASSIGNED, true);
  }

  @Get(':id/summary')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(resellerSummaryEndpoint())
  async summary(
    @IdParam() id: string,
    @Query() query: ResellerRangeRequestDto
  ): One<ResellerSummaryResponseDto> {
    return ok(await this.resellers.summary(id, query), M.SUMMARY_LOADED);
  }

  @Get(':id/invoices')
  @Roles(...TENANT_WIDE_ROLES)
  @ApiEndpoint(resellerInvoicesEndpoint())
  async invoices(
    @IdParam() id: string,
    @Query() query: ResellerInvoiceQueryRequestDto
  ): Many<ResellerInvoiceResponseDto> {
    return okPage(await this.resellers.invoices(id, query), M.INVOICES_LOADED);
  }
}
