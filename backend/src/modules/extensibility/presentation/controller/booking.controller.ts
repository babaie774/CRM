import { RoleType } from '@modules/base/auth/domain/enum';
import { Roles } from '@modules/base/auth/presentation/decorator';
import { IdParam } from '@modules/base/core/presentation/decorator';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Post, Put, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { EXTENSIBILITY_MESSAGES as MSG } from '../../domain/constant';
import {
  cancelBookingEndpoint,
  createBookingEndpoint,
  listBookingsEndpoint,
  listResourcesEndpoint,
  saveResourceEndpoint,
} from '../../use-case/config';
import {
  BookingQueryRequestDto,
  BookingResponseDto,
  CreateBookingRequestDto,
  ResourceResponseDto,
  SaveResourceRequestDto,
} from '../../use-case/dto';
import { BookingService } from '../../use-case/service';

@ApiTags('Extensibility')
@Controller('extensibility')
export class BookingController {
  constructor(private readonly bookings: BookingService) {}

  @Get('resources')
  @ApiEndpoint(listResourcesEndpoint())
  async resources(): One<ResourceResponseDto[]> {
    return ok(await this.bookings.listResources(), MSG.RESOURCES_LOADED);
  }

  @Post('resources')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(saveResourceEndpoint())
  async addResource(
    @Body() body: SaveResourceRequestDto
  ): One<ResourceResponseDto> {
    return ok(
      await this.bookings.saveResource(null, body),
      MSG.RESOURCE_SAVED,
      true
    );
  }

  @Put('resources/:id')
  @Roles(RoleType.OWNER, RoleType.MANAGER)
  @ApiEndpoint(saveResourceEndpoint())
  async editResource(
    @IdParam() id: string,
    @Body() body: SaveResourceRequestDto
  ): One<ResourceResponseDto> {
    return ok(await this.bookings.saveResource(id, body), MSG.RESOURCE_SAVED);
  }

  @Get('bookings')
  @ApiEndpoint(listBookingsEndpoint())
  async list(
    @Query() query: BookingQueryRequestDto
  ): One<BookingResponseDto[]> {
    return ok(await this.bookings.list(query), MSG.BOOKINGS_LOADED);
  }

  @Post('bookings')
  @ApiEndpoint(createBookingEndpoint())
  async book(@Body() body: CreateBookingRequestDto): One<BookingResponseDto> {
    return ok(await this.bookings.create(body), MSG.BOOKING_SAVED, true);
  }

  @Post('bookings/:id/cancel')
  @ApiEndpoint(cancelBookingEndpoint())
  async cancel(@IdParam() id: string): One<BookingResponseDto> {
    return ok(await this.bookings.cancel(id), MSG.BOOKING_CANCELLED);
  }
}
