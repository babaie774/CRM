import { IdParam } from '@modules/base/core/presentation/decorator';
import { Many, ok, okPage, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';
import {
  ClinicManagers,
  ClinicStaff,
} from '@modules/clinic/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Put,
  Query,
} from '@nestjs/common';

import { BOOKING_LINK_MESSAGES as M } from '../../domain/constant';
import {
  bookingLinkEventsEndpoint,
  deleteBookingLinkEndpoint,
  listBookingLinksEndpoint,
  saveBookingLinkEndpoint,
} from '../../use-case/config';
import {
  BookingLinkEventQueryRequestDto,
  BookingLinkEventResponseDto,
  BookingLinkResponseDto,
  SaveBookingLinkRequestDto,
} from '../../use-case/dto';
import { BookingLinkService } from '../../use-case/service';

/** Managers only: the narrower role list sits on each route. */
@Controller('clinic/booking-links')
@ClinicStaff()
export class BookingLinkController {
  constructor(private readonly links: BookingLinkService) {}

  @Get()
  @ClinicManagers()
  @ApiEndpoint(listBookingLinksEndpoint())
  async list(): One<BookingLinkResponseDto[]> {
    return ok(await this.links.findAll(), M.LOADED);
  }

  @Post()
  @ClinicManagers()
  @ApiEndpoint(saveBookingLinkEndpoint())
  async create(
    @Body() body: SaveBookingLinkRequestDto
  ): One<BookingLinkResponseDto> {
    return ok(await this.links.save(body), M.SAVED, true);
  }

  @Put(':id')
  @ClinicManagers()
  @ApiEndpoint(saveBookingLinkEndpoint())
  async update(
    @IdParam() id: string,
    @Body() body: SaveBookingLinkRequestDto
  ): One<BookingLinkResponseDto> {
    return ok(await this.links.save(body, id), M.SAVED);
  }

  @Delete(':id')
  @ClinicManagers()
  @ApiEndpoint(deleteBookingLinkEndpoint())
  async remove(@IdParam() id: string): One<null> {
    await this.links.remove(id);
    return ok(null, M.DELETED);
  }

  @Get(':id/events')
  @ClinicManagers()
  @ApiEndpoint(bookingLinkEventsEndpoint())
  async events(
    @IdParam() id: string,
    @Query() query: BookingLinkEventQueryRequestDto
  ): Many<BookingLinkEventResponseDto> {
    return okPage(await this.links.events(id, query), M.EVENTS_LOADED);
  }
}
