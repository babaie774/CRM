import { IdParam } from '@modules/base/core/presentation/decorator';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Delete, Get, Post, Query } from '@nestjs/common';

import { CLINIC_MESSAGES as MSG } from '../../domain/constant';
import {
  addWaitlistEndpoint,
  cancelBookingEndpoint,
  createBookingEndpoint,
  depositEndpoint,
  listBookingsEndpoint,
  listWaitlistEndpoint,
  noShowEndpoint,
  removeWaitlistEndpoint,
  rescheduleEndpoint,
} from '../../use-case/config';
import {
  AddWaitlistRequestDto,
  BookingRangeQueryRequestDto,
  BookingResponseDto,
  CancelBookingRequestDto,
  CancelResultResponseDto,
  CreateBookingRequestDto,
  DepositRequestDto,
  RescheduleRequestDto,
  WaitlistQueryRequestDto,
  WaitlistResponseDto,
} from '../../use-case/dto';
import { ClinicBookingService, WaitlistService } from '../../use-case/service';
import { ClinicStaff } from '../decorator';

import { ok, Reply } from './clinic-response.util';

@Controller('clinic')
@ClinicStaff()
export class BookingController {
  constructor(
    private readonly bookings: ClinicBookingService,
    private readonly waitlist: WaitlistService
  ) {}

  @Get('bookings')
  @ApiEndpoint(listBookingsEndpoint())
  async list(
    @Query() query: BookingRangeQueryRequestDto
  ): Reply<BookingResponseDto[]> {
    return ok(await this.bookings.list(query), MSG.BOOKINGS_LOADED);
  }

  @Post('bookings')
  @ApiEndpoint(createBookingEndpoint())
  async create(
    @Body() body: CreateBookingRequestDto
  ): Reply<BookingResponseDto> {
    return ok(await this.bookings.create(body), MSG.BOOKING_SAVED);
  }

  @Post('bookings/:id/deposit')
  @ApiEndpoint(depositEndpoint())
  async deposit(
    @IdParam() id: string,
    @Body() body: DepositRequestDto
  ): Reply<BookingResponseDto> {
    return ok(await this.bookings.deposit(id, body.amount), MSG.BOOKING_SAVED);
  }

  @Post('bookings/:id/reschedule')
  @ApiEndpoint(rescheduleEndpoint())
  async reschedule(
    @IdParam() id: string,
    @Body() body: RescheduleRequestDto
  ): Reply<BookingResponseDto> {
    return ok(await this.bookings.reschedule(id, body), MSG.BOOKING_SAVED);
  }

  @Post('bookings/:id/cancel')
  @ApiEndpoint(cancelBookingEndpoint())
  async cancel(
    @IdParam() id: string,
    @Body() body: CancelBookingRequestDto
  ): Reply<CancelResultResponseDto> {
    return ok(await this.bookings.cancel(id, body), MSG.BOOKING_SAVED);
  }

  @Post('bookings/:id/no-show')
  @ApiEndpoint(noShowEndpoint())
  async noShow(@IdParam() id: string): Reply<BookingResponseDto> {
    return ok(await this.bookings.noShow(id), MSG.BOOKING_SAVED);
  }

  @Get('waitlist')
  @ApiEndpoint(listWaitlistEndpoint())
  async waitlistRows(
    @Query() query: WaitlistQueryRequestDto
  ): Reply<WaitlistResponseDto[]> {
    return ok(await this.waitlist.list(query), MSG.WAITLIST_LOADED);
  }

  @Post('waitlist')
  @ApiEndpoint(addWaitlistEndpoint())
  async addWaitlist(
    @Body() body: AddWaitlistRequestDto
  ): Reply<WaitlistResponseDto> {
    return ok(await this.waitlist.add(body), MSG.WAITLIST_SAVED);
  }

  @Delete('waitlist/:id')
  @ApiEndpoint(removeWaitlistEndpoint())
  async removeWaitlist(@IdParam() id: string): Reply<WaitlistResponseDto> {
    return ok(await this.waitlist.remove(id), MSG.WAITLIST_REMOVED);
  }
}
