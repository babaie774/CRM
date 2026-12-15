import { IdParam } from '@modules/base/core/presentation/decorator';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Post, Put, Query } from '@nestjs/common';

import { CLINIC_MESSAGES as MSG } from '../../domain/constant';
import {
  cancelVisitEndpoint,
  checkInBookingEndpoint,
  checkInEndpoint,
  createReferralEndpoint,
  finishVisitEndpoint,
  getRecordEndpoint,
  getVisitEndpoint,
  queueEndpoint,
  saveRecordEndpoint,
  startVisitEndpoint,
} from '../../use-case/config';
import {
  CheckInRequestDto,
  ClinicRecordResponseDto,
  CreateReferralRequestDto,
  FinishVisitRequestDto,
  QueueQueryRequestDto,
  ReferralResponseDto,
  SaveRecordRequestDto,
  VisitResponseDto,
} from '../../use-case/dto';
import {
  ClinicalRecordService,
  ReferralService,
  VisitService,
} from '../../use-case/service';
import { ClinicStaff } from '../decorator';

import { ok, Reply } from './clinic-response.util';

@Controller('clinic')
@ClinicStaff()
export class VisitController {
  constructor(
    private readonly visits: VisitService,
    private readonly records: ClinicalRecordService,
    private readonly referrals: ReferralService
  ) {}

  @Get('queue')
  @ApiEndpoint(queueEndpoint())
  async queue(@Query() query: QueueQueryRequestDto): Reply<VisitResponseDto[]> {
    return ok(await this.visits.queue(query), MSG.QUEUE_LOADED);
  }

  @Post('visits')
  @ApiEndpoint(checkInEndpoint())
  async checkIn(@Body() body: CheckInRequestDto): Reply<VisitResponseDto> {
    return ok(await this.visits.checkIn(body), MSG.VISIT_SAVED);
  }

  @Post('visits/from-booking/:bookingId')
  @ApiEndpoint(checkInBookingEndpoint())
  async checkInBooking(
    @IdParam('bookingId') bookingId: string
  ): Reply<VisitResponseDto> {
    return ok(await this.visits.checkInBooking(bookingId), MSG.VISIT_SAVED);
  }

  @Get('visits/:id')
  @ApiEndpoint(getVisitEndpoint())
  async get(@IdParam() id: string): Reply<VisitResponseDto> {
    return ok(await this.visits.getOne(id), MSG.VISIT_LOADED);
  }

  @Post('visits/:id/start')
  @ApiEndpoint(startVisitEndpoint())
  async start(@IdParam() id: string): Reply<VisitResponseDto> {
    return ok(await this.visits.start(id), MSG.VISIT_SAVED);
  }

  @Post('visits/:id/finish')
  @ApiEndpoint(finishVisitEndpoint())
  async finish(
    @IdParam() id: string,
    @Body() body: FinishVisitRequestDto
  ): Reply<VisitResponseDto> {
    return ok(await this.visits.finish(id, body), MSG.VISIT_SAVED);
  }

  @Post('visits/:id/cancel')
  @ApiEndpoint(cancelVisitEndpoint())
  async cancel(@IdParam() id: string): Reply<VisitResponseDto> {
    return ok(await this.visits.cancel(id), MSG.VISIT_SAVED);
  }

  @Get('visits/:id/record')
  @ApiEndpoint(getRecordEndpoint())
  async record(@IdParam() id: string): Reply<ClinicRecordResponseDto | null> {
    return ok(await this.records.get(id), MSG.RECORD_LOADED);
  }

  @Put('visits/:id/record')
  @ApiEndpoint(saveRecordEndpoint())
  async saveRecord(
    @IdParam() id: string,
    @Body() body: SaveRecordRequestDto
  ): Reply<ClinicRecordResponseDto> {
    return ok(await this.records.save(id, body), MSG.RECORD_SAVED);
  }

  @Post('visits/:id/referrals')
  @ApiEndpoint(createReferralEndpoint())
  async refer(
    @IdParam() id: string,
    @Body() body: CreateReferralRequestDto
  ): Reply<ReferralResponseDto> {
    return ok(await this.referrals.create(id, body), MSG.REFERRAL_SAVED);
  }
}
