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
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { ACCOUNTING_MESSAGES } from '../../domain/constant';
import {
  accountingSummaryEndpoint,
  deleteAccountingMappingEndpoint,
  exportAccountingEndpoint,
  getAccountingConnectionEndpoint,
  importSettlementsEndpoint,
  listAccountingItemsEndpoint,
  listAccountingMappingsEndpoint,
  matchSettlementEndpoint,
  pullSettlementsEndpoint,
  reconcileEndpoint,
  retryAccountingItemEndpoint,
  saveAccountingConnectionEndpoint,
  saveAccountingMappingEndpoint,
} from '../../use-case/config';
import {
  AccountingConnectionResponseDto,
  AccountingCsvRequestDto,
  AccountingImportResultResponseDto,
  AccountingMappingQueryRequestDto,
  AccountingMappingResponseDto,
  AccountingSummaryResponseDto,
  AccountingSyncItemQueryRequestDto,
  AccountingSyncItemResponseDto,
  MatchSettlementRequestDto,
  ReconcileRequestDto,
  ReconcileResponseDto,
  SaveAccountingConnectionRequestDto,
  SaveAccountingMappingRequestDto,
} from '../../use-case/dto';
import {
  AccountingConnectionService,
  AccountingMappingService,
  AccountingReportService,
  AccountingSettlementService,
} from '../../use-case/service';

type ItemResponse = Promise<UnifiedGetResponse<AccountingSyncItemResponseDto>>;

@ApiTags('Accounting')
@Controller('accounting')
@Roles(RoleType.OWNER, RoleType.MANAGER)
export class AccountingController {
  constructor(
    private readonly connections: AccountingConnectionService,
    private readonly mappings: AccountingMappingService,
    private readonly reports: AccountingReportService,
    private readonly settlements: AccountingSettlementService
  ) {}

  @Get('connection')
  @ApiEndpoint(getAccountingConnectionEndpoint())
  async connection(): Promise<
    UnifiedGetResponse<AccountingConnectionResponseDto | null>
  > {
    return GetResponseFactory.createGetResponse({
      data: await this.connections.findOne(),
      message: ACCOUNTING_MESSAGES.CONNECTION_LOADED,
    });
  }

  @Put('connection')
  @Roles(RoleType.OWNER)
  @ApiEndpoint(saveAccountingConnectionEndpoint())
  async saveConnection(
    @Body() body: SaveAccountingConnectionRequestDto
  ): Promise<UnifiedGetResponse<AccountingConnectionResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.connections.save(body),
      message: ACCOUNTING_MESSAGES.CONNECTION_SAVED,
    });
  }

  @Get('mappings')
  @ApiEndpoint(listAccountingMappingsEndpoint())
  async mappingList(
    @Query() query: AccountingMappingQueryRequestDto
  ): Promise<UnifiedGetResponse<AccountingMappingResponseDto[]>> {
    return GetResponseFactory.createGetResponse({
      data: await this.mappings.findAll(query),
      message: ACCOUNTING_MESSAGES.MAPPINGS_LOADED,
    });
  }

  @Post('mappings')
  @ApiEndpoint(saveAccountingMappingEndpoint())
  async saveMapping(
    @Body() body: SaveAccountingMappingRequestDto
  ): Promise<UnifiedGetResponse<AccountingMappingResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.mappings.save(body),
      message: ACCOUNTING_MESSAGES.MAPPING_SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Delete('mappings/:id')
  @ApiEndpoint(deleteAccountingMappingEndpoint())
  async deleteMapping(
    @IdParam() id: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.mappings.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: ACCOUNTING_MESSAGES.MAPPING_DELETED,
    });
  }

  @Get('items')
  @ApiEndpoint(listAccountingItemsEndpoint())
  async items(
    @Query() query: AccountingSyncItemQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<AccountingSyncItemResponseDto>> {
    const page = await this.reports.findPage(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items,
      message: ACCOUNTING_MESSAGES.ITEMS_LOADED,
    });
  }

  @Get('items/summary')
  @ApiEndpoint(accountingSummaryEndpoint())
  async summary(): Promise<UnifiedGetResponse<AccountingSummaryResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.reports.summary(),
      message: ACCOUNTING_MESSAGES.ITEMS_LOADED,
    });
  }

  @Post('items/:id/retry')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(retryAccountingItemEndpoint())
  async retry(@IdParam() id: string): ItemResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.reports.retry(id),
      message: ACCOUNTING_MESSAGES.ITEM_RETRIED,
    });
  }

  @Post('items/:id/match')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(matchSettlementEndpoint())
  async match(
    @IdParam() id: string,
    @Body() body: MatchSettlementRequestDto
  ): ItemResponse {
    return GetResponseFactory.createGetResponse({
      data: await this.settlements.match(id, body.invoiceId),
      message: ACCOUNTING_MESSAGES.ITEM_MATCHED,
    });
  }

  @Post('export')
  @HttpCode(HttpStatus.OK)
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="accounting-export.csv"')
  @ApiEndpoint(exportAccountingEndpoint())
  export(): Promise<string> {
    return this.reports.exportCsv();
  }

  @Post('settlements/import')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(importSettlementsEndpoint())
  async importSettlements(
    @Body() body: AccountingCsvRequestDto
  ): Promise<UnifiedGetResponse<AccountingImportResultResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.settlements.importCsv(body.csv),
      message: ACCOUNTING_MESSAGES.IMPORT_DONE,
    });
  }

  @Post('settlements/pull')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(pullSettlementsEndpoint())
  async pull(): Promise<UnifiedGetResponse<null>> {
    await this.settlements.queuePull();
    return GetResponseFactory.createGetResponse({
      data: null,
      message: ACCOUNTING_MESSAGES.PULL_QUEUED,
    });
  }

  @Post('reconcile')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(reconcileEndpoint())
  async reconcile(
    @Body() body: ReconcileRequestDto
  ): Promise<UnifiedGetResponse<ReconcileResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: await this.reports.reconcile(body.csv),
      message: ACCOUNTING_MESSAGES.RECONCILED,
    });
  }
}
