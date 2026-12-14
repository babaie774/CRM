import { IdParam } from '@modules/base/core/presentation/decorator';
import { UnifiedPaginatedResponse } from '@modules/base/response/domain/interface';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Post, Put, Query } from '@nestjs/common';

import { CALL_BANK_MESSAGES as MSG } from '../../domain/constant';
import {
  activateEndpoint,
  createCallListEndpoint,
  getCallListEndpoint,
  importRowsEndpoint,
  listCallListsEndpoint,
  listRecordsEndpoint,
  listStatsEndpoint,
  rechargeEndpoint,
  updateCallListEndpoint,
} from '../../use-case/config';
import {
  ActivateRequestDto,
  BankRecordResponseDto,
  CallListResponseDto,
  CountResponseDto,
  ImportRequestDto,
  ImportResultResponseDto,
  ListQueryRequestDto,
  ListStatsResponseDto,
  RecordQueryRequestDto,
  SaveCallListRequestDto,
} from '../../use-case/dto';
import { CallListService, CallQueueService } from '../../use-case/service';
import { CallBankManagers, CallBankStaff } from '../decorator';

import { ok, okPage, Reply } from './call-bank-response.util';

@Controller('call-bank/lists')
@CallBankStaff()
export class CallListController {
  constructor(
    private readonly lists: CallListService,
    private readonly queue: CallQueueService
  ) {}

  @Get()
  @ApiEndpoint(listCallListsEndpoint())
  async list(
    @Query() query: ListQueryRequestDto
  ): Reply<CallListResponseDto[]> {
    return ok(
      await this.lists.list(Boolean(query.isArchivedToo)),
      MSG.LISTS_LOADED
    );
  }

  @Post()
  @CallBankManagers()
  @ApiEndpoint(createCallListEndpoint())
  async create(
    @Body() body: SaveCallListRequestDto
  ): Reply<CallListResponseDto> {
    return ok(await this.lists.save(body), MSG.LIST_SAVED);
  }

  @Get(':id')
  @ApiEndpoint(getCallListEndpoint())
  async get(@IdParam() id: string): Reply<CallListResponseDto> {
    return ok(await this.lists.getOne(id), MSG.LISTS_LOADED);
  }

  @Put(':id')
  @CallBankManagers()
  @ApiEndpoint(updateCallListEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveCallListRequestDto
  ): Reply<CallListResponseDto> {
    return ok(await this.lists.save(body, id), MSG.LIST_SAVED);
  }

  @Post(':id/import')
  @CallBankManagers()
  @ApiEndpoint(importRowsEndpoint())
  async import(
    @IdParam() id: string,
    @Body() body: ImportRequestDto
  ): Reply<ImportResultResponseDto> {
    return ok(await this.lists.import(id, body), MSG.IMPORTED);
  }

  @Post(':id/activate')
  @CallBankManagers()
  @ApiEndpoint(activateEndpoint())
  async activate(
    @IdParam() id: string,
    @Body() body: ActivateRequestDto
  ): Reply<CountResponseDto> {
    return ok(
      { total: await this.lists.activate(id, body.count) },
      MSG.ACTIVATED
    );
  }

  @Post(':id/recharge')
  @CallBankManagers()
  @ApiEndpoint(rechargeEndpoint())
  async recharge(@IdParam() id: string): Reply<CountResponseDto> {
    return ok({ total: await this.lists.recharge(id) }, MSG.RECHARGED);
  }

  @Get(':id/stats')
  @ApiEndpoint(listStatsEndpoint())
  async stats(@IdParam() id: string): Reply<ListStatsResponseDto> {
    return ok(await this.lists.stats(id), MSG.STATS_LOADED);
  }

  @Get(':id/records')
  @CallBankManagers()
  @ApiEndpoint(listRecordsEndpoint())
  async records(
    @IdParam() id: string,
    @Query() query: RecordQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<BankRecordResponseDto>> {
    return okPage(await this.queue.page(id, query), MSG.RECORDS_LOADED);
  }
}
