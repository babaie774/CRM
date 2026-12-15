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
} from '../entity';
import { ReferralStatus, WaitlistStatus } from '../enum';

/** Settings, staff roles and the service catalog. */
export interface ClinicSetupRepositoryPort {
  findSettings(): Promise<ClinicSettings | null>;
  upsertSettings(values: Partial<ClinicSettings>): Promise<ClinicSettings>;
  listMembers(): Promise<ClinicMember[]>;
  findMember(userId: string): Promise<ClinicMember | null>;
  saveMember(values: Partial<ClinicMember>): Promise<ClinicMember>;
  removeMember(userId: string): Promise<void>;
  listServices(isActiveOnly: boolean): Promise<ClinicService[]>;
  findService(id: string): Promise<ClinicService | null>;
  saveService(values: Partial<ClinicService>): Promise<ClinicService>;
}

export interface VisitDayFilter {
  day: string;
  doctorUserId?: string;
}

/** Visits, their clinical notes and who opened them. */
export interface VisitRepositoryPort {
  createVisit(values: Partial<ClinicVisit>): Promise<ClinicVisit>;
  saveVisit(row: ClinicVisit): Promise<ClinicVisit>;
  findVisit(id: string): Promise<ClinicVisit | null>;
  listDay(filter: VisitDayFilter): Promise<ClinicVisit[]>;
  listByContact(contactId: string, limit: number): Promise<ClinicVisit[]>;
  listCheckout(limit: number): Promise<ClinicVisit[]>;
  findRecord(visitId: string): Promise<ClinicRecord | null>;
  saveRecord(values: Partial<ClinicRecord>): Promise<ClinicRecord>;
  listRecords(contactId: string): Promise<ClinicRecord[]>;
  addAccessLog(values: Partial<ClinicAccessLog>): Promise<void>;
  listAccessLog(contactId: string, limit: number): Promise<ClinicAccessLog[]>;
}

export interface ReferralFilter {
  status?: ReferralStatus;
  contactId?: string;
}

/** Consents and referrals of a patient. */
export interface PatientPaperRepositoryPort {
  addConsent(values: Partial<ClinicConsent>): Promise<ClinicConsent>;
  listConsents(contactId: string): Promise<ClinicConsent[]>;
  createReferral(values: Partial<ClinicReferral>): Promise<ClinicReferral>;
  findReferral(id: string): Promise<ClinicReferral | null>;
  saveReferral(row: ClinicReferral): Promise<ClinicReferral>;
  listReferrals(
    filter: ReferralFilter,
    limit: number
  ): Promise<ClinicReferral[]>;
}

export interface BookingRangeFilter {
  from: Date;
  to: Date;
  doctorUserId?: string;
  contactId?: string;
}

export interface WaitlistMatch {
  doctorUserId: string;
  serviceId: string;
  limit: number;
}

/** Bookings with their deposit, the waiting list and the wallet. */
export interface BookingRepositoryPort {
  createBooking(values: Partial<ClinicBooking>): Promise<ClinicBooking>;
  saveBooking(row: ClinicBooking): Promise<ClinicBooking>;
  findBooking(id: string): Promise<ClinicBooking | null>;
  listBookings(
    filter: BookingRangeFilter,
    limit: number
  ): Promise<ClinicBooking[]>;
  createWaitlist(values: Partial<ClinicWaitlist>): Promise<ClinicWaitlist>;
  saveWaitlist(row: ClinicWaitlist): Promise<ClinicWaitlist>;
  findWaitlist(id: string): Promise<ClinicWaitlist | null>;
  listWaitlist(
    status: WaitlistStatus | undefined,
    limit: number
  ): Promise<ClinicWaitlist[]>;
  matchWaitlist(match: WaitlistMatch): Promise<ClinicWaitlist[]>;
  addWalletEntry(values: Partial<WalletEntry>): Promise<WalletEntry>;
  listWallet(contactId: string, limit: number): Promise<WalletEntry[]>;
  walletBalance(contactId: string): Promise<number>;
}

export const CLINIC_SETUP_REPOSITORY_TOKEN = Symbol(
  'CLINIC_SETUP_REPOSITORY_TOKEN'
);
export const VISIT_REPOSITORY_TOKEN = Symbol('VISIT_REPOSITORY_TOKEN');
export const PATIENT_PAPER_REPOSITORY_TOKEN = Symbol(
  'PATIENT_PAPER_REPOSITORY_TOKEN'
);
export const BOOKING_REPOSITORY_TOKEN = Symbol('BOOKING_REPOSITORY_TOKEN');
