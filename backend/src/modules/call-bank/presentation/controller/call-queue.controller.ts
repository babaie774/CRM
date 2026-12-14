import { IdParam } from '@modules/base/core/presentation/decorator';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Post } from '@nestjs/common';

import { CALL_BANK_MESSAGES as MSG } from '../../domain/constant';
import {
  getRecordEndpoint,
  handoverEndpoint,
  listDncEndpoint,
  nextRecordEndpoint,
  releaseRecordEndpoint,
  reopenRecordEndpoint,
  saveResultEndpoint,
} from '../../use-case/config';
import {
  DncResponseDto,
  HandoverRequestDto,
  HandoverResponseDto,
  NextRecordRequestDto,
  RecordDetailResponseDto,
  ResultResponseDto,
  SaveResultRequestDto,
} from '../../use-case/dto';
import {
  CallQueueService,
  CallResultService,
  HandoverService,
} from '../../use-case/service';
import { CallBankManagers, CallBankStaff } from '../decorator';

import { ok, Reply } from './call-bank-response.util';

@Controller('call-bank')
@CallBankStaff()
export class CallQueueController {
  constructor(
    private readonly queue: CallQueueService,
    private readonly results: CallResultService,
    private readonly handovers: HandoverService
  ) {}

  @Post('next')
  @ApiEndpoint(nextRecordEndpoint())
  async next(
    @Body() body: NextRecordRequestDto
  ): Reply<RecordDetailResponseDto | null> {
    const next = await this.queue.next(body.listId);
    return ok(next, next ? MSG.NEXT_LOADED : MSG.QUEUE_EMPTY);
  }

  @Get('records/:id')
  @ApiEndpoint(getRecordEndpoint())
  async record(@IdParam() id: string): Reply<RecordDetailResponseDto> {
    return ok(await this.queue.detail(id), MSG.RECORD_LOADED);
  }

  @Post('records/:id/release')
  @ApiEndpoint(releaseRecordEndpoint())
  async release(@IdParam() id: string): Reply<null> {
    await this.queue.release(id);
    return ok(null, MSG.RELEASED);
  }

  @Post('records/:id/result')
  @ApiEndpoint(saveResultEndpoint())
  async result(
    @IdParam() id: string,
    @Body() body: SaveResultRequestDto
  ): Reply<ResultResponseDto> {
    return ok(await this.results.save(id, body), MSG.RESULT_SAVED);
  }

  @Post('records/:id/reopen')
  @CallBankManagers()
  @ApiEndpoint(reopenRecordEndpoint())
  async reopen(@IdParam() id: string): Reply<RecordDetailResponseDto> {
    return ok(await this.queue.reopen(id), MSG.REOPENED);
  }

  @Get('dnc')
  @CallBankManagers()
  @ApiEndpoint(listDncEndpoint())
  async dnc(): Reply<DncResponseDto[]> {
    return ok(await this.queue.dnc(), MSG.DNC_LOADED);
  }

  @Post('handover')
  @CallBankManagers()
  @ApiEndpoint(handoverEndpoint())
  async handover(@Body() body: HandoverRequestDto): Reply<HandoverResponseDto> {
    return ok(await this.handovers.handover(body), MSG.HANDOVER_DONE);
  }
}
