import { TenantStoreRepository } from '@modules/base/repository/infra/repository';
import { ClinicModule } from '@modules/clinic';
import { ContactModule } from '@modules/contact';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { BookingLink, BookingLinkEvent } from './domain/entity';
import {
  BOOKING_LINK_REPOSITORY_TOKEN,
  BOOKING_LINK_STORE_PORT,
} from './domain/interface';
import { BookingLinkRepository } from './infra/repository';
import {
  BookingLinkController,
  PublicBookingLinkController,
} from './presentation/controller';
import {
  BookingLinkIntakeService,
  BookingLinkService,
} from './use-case/service';

/**
 * Clinic add-on: bookings from Paziresh24, Nobat and other online booking
 * sites land on the clinic calendar, and the sites read its free times (28.15).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([BookingLink, BookingLinkEvent]),
    ClinicModule,
    ContactModule,
    TenantModule,
  ],
  controllers: [BookingLinkController, PublicBookingLinkController],
  providers: [
    TenantStoreRepository,
    { provide: BOOKING_LINK_STORE_PORT, useExisting: TenantStoreRepository },
    BookingLinkRepository,
    {
      provide: BOOKING_LINK_REPOSITORY_TOKEN,
      useExisting: BookingLinkRepository,
    },
    BookingLinkService,
    BookingLinkIntakeService,
  ],
})
export class ClinicBookingLinkModule {}
