import { CommunicationModule } from '@modules/communication';
import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';
import { NotificationModule } from '@modules/notification';
import { PortalModule } from '@modules/portal';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Appointment } from './domain/entity';
import {
  APPOINTMENT_JOB_REPOSITORY_TOKEN,
  APPOINTMENT_REPOSITORY_TOKEN,
} from './domain/interface';
import { AppointmentTrashProvider } from './infra/provider';
import {
  AppointmentJobRepository,
  AppointmentRepository,
} from './infra/repository';
import { AppointmentController } from './presentation/controller';
import { AppointmentReminderJob } from './presentation/job';
import { APPOINTMENT_BOOKING_PORT } from './use-case/port';
import {
  AppointmentBookingService,
  AppointmentReminderService,
  AppointmentService,
} from './use-case/service';

/** General appointments, attendance and SMS reminders (section 17). */
@Module({
  imports: [
    TypeOrmModule.forFeature([Appointment]),
    CommunicationModule,
    ContactModule,
    IdentityModule,
    NotificationModule,
    PortalModule,
  ],
  controllers: [AppointmentController],
  providers: [
    AppointmentTrashProvider,
    AppointmentService,
    AppointmentBookingService,
    {
      provide: APPOINTMENT_BOOKING_PORT,
      useExisting: AppointmentBookingService,
    },
    AppointmentReminderService,
    AppointmentReminderJob,
    AppointmentRepository,
    AppointmentJobRepository,
    {
      provide: APPOINTMENT_REPOSITORY_TOKEN,
      useExisting: AppointmentRepository,
    },
    {
      provide: APPOINTMENT_JOB_REPOSITORY_TOKEN,
      useExisting: AppointmentJobRepository,
    },
  ],
  exports: [APPOINTMENT_BOOKING_PORT],
})
export class AppointmentModule {}
