import { AppointmentModule } from '@modules/appointment';
import { CommunicationModule } from '@modules/communication';
import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';
import { InvoiceModule } from '@modules/invoice';
import { NotificationModule } from '@modules/notification';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  ClinicAccessLog,
  ClinicBooking,
  ClinicConsent,
  ClinicMember,
  ClinicRecord,
  ClinicReferral,
  ClinicService,
  ClinicSettings,
  ClinicVisit,
  ClinicWaitlist,
  WalletEntry,
} from './domain/entity';
import {
  BOOKING_REPOSITORY_TOKEN,
  CLINIC_SETUP_REPOSITORY_TOKEN,
  PATIENT_PAPER_REPOSITORY_TOKEN,
  VISIT_REPOSITORY_TOKEN,
} from './domain/interface';
import {
  BookingRepository,
  ClinicSetupRepository,
  PatientPaperRepository,
  VisitRepository,
} from './infra/repository';
import {
  BookingController,
  ClinicSetupController,
  FrontDeskController,
  PatientController,
  VisitController,
} from './presentation/controller';
import {
  CheckoutService,
  ClinicAccessService,
  ClinicalRecordService,
  ClinicBookingService,
  ClinicSetupService,
  PatientFileService,
  ReceptionNoticeService,
  ReferralService,
  VisitService,
  WaitlistService,
  WalletService,
} from './use-case/service';

/**
 * Clinic add-on: reception and doctor queues, visit records with access
 * rules, consents, referrals and the cashier handoff (28.x), bookings with
 * deposits, cancel rules, waiting list and patient wallet (25.11–25.14).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      ClinicSettings,
      ClinicMember,
      ClinicService,
      ClinicVisit,
      ClinicRecord,
      ClinicAccessLog,
      ClinicConsent,
      ClinicReferral,
      ClinicBooking,
      ClinicWaitlist,
      WalletEntry,
    ]),
    AppointmentModule,
    CommunicationModule,
    ContactModule,
    IdentityModule,
    InvoiceModule,
    NotificationModule,
  ],
  controllers: [
    ClinicSetupController,
    VisitController,
    FrontDeskController,
    BookingController,
    PatientController,
  ],
  providers: [
    CheckoutService,
    ClinicAccessService,
    ClinicalRecordService,
    ClinicBookingService,
    ClinicSetupService,
    PatientFileService,
    ReceptionNoticeService,
    ReferralService,
    VisitService,
    WaitlistService,
    WalletService,
    ClinicSetupRepository,
    VisitRepository,
    PatientPaperRepository,
    BookingRepository,
    {
      provide: CLINIC_SETUP_REPOSITORY_TOKEN,
      useExisting: ClinicSetupRepository,
    },
    { provide: VISIT_REPOSITORY_TOKEN, useExisting: VisitRepository },
    {
      provide: PATIENT_PAPER_REPOSITORY_TOKEN,
      useExisting: PatientPaperRepository,
    },
    { provide: BOOKING_REPOSITORY_TOKEN, useExisting: BookingRepository },
  ],
})
export class ClinicModule {}
