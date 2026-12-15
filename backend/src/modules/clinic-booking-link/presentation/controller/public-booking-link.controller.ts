import { Public } from '@modules/base/auth/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import {
  BOOKING_LINK_MESSAGES as M,
  BOOKING_LINK_SECRET_HEADER,
} from '../../domain/constant';
import {
  bookingLinkSlotsEndpoint,
  bookingLinkWebhookEndpoint,
} from '../../use-case/config';
import {
  BookingIntakeResponseDto,
  FreeSlotResponseDto,
  SlotsQueryRequestDto,
} from '../../use-case/dto';
import { BookingLinkIntakeService } from '../../use-case/service';

/** Where Paziresh24, Nobat or a bridge send bookings and read free times. */
@ApiTags('Clinic booking links (public)')
@Controller('public/clinic-booking-links/:token')
@Public()
export class PublicBookingLinkController {
  constructor(private readonly intake: BookingLinkIntakeService) {}

  @Post('bookings')
  @HttpCode(HttpStatus.OK)
  @ApiEndpoint(bookingLinkWebhookEndpoint())
  async receive(
    @Param('token') token: string,
    @Body() body: unknown,
    @Headers(BOOKING_LINK_SECRET_HEADER) secret?: string
  ): One<BookingIntakeResponseDto> {
    return ok(await this.intake.receive(token, body, secret), M.RECEIVED);
  }

  @Get('slots')
  @ApiEndpoint(bookingLinkSlotsEndpoint())
  async slots(
    @Param('token') token: string,
    @Query() query: SlotsQueryRequestDto,
    @Headers(BOOKING_LINK_SECRET_HEADER) secret?: string
  ): One<FreeSlotResponseDto[]> {
    return ok(
      await this.intake.slots(token, secret, query.doctorRef),
      M.SLOTS_LOADED
    );
  }
}
