export type ClinicRole = 'doctor' | 'nurse' | 'reception' | 'cashier';
export type VisitStatus =
  'waiting' | 'in_visit' | 'checkout' | 'closed' | 'cancelled';
export type VisitSource = 'walk_in' | 'booking' | 'referral';
export type FormFieldType = 'text' | 'number' | 'choice' | 'check';
export type ConsentLevel = 'general' | 'clinical';
export type ReferralStatus = 'open' | 'accepted' | 'cancelled';
export type DepositStatus =
  'none' | 'paid' | 'applied' | 'refunded' | 'forfeited';
export type BookingStatus =
  'booked' | 'checked_in' | 'cancelled' | 'late_cancelled' | 'no_show';
export type WaitlistStatus = 'waiting' | 'offered' | 'booked' | 'removed';
export type WalletEntryKind =
  'charge' | 'deposit' | 'spend' | 'refund' | 'penalty' | 'adjust';

export interface ClinicSettings {
  hasWaitingStep: boolean;
  hasCheckoutStep: boolean;
  cancelHours: number;
  lateCancelFee: number;
  maxReschedules: number;
  offerCount: number;
  isConfidentialDefault: boolean;
  /** Simple panel for a small clinic: only the daily screens (28.13). */
  isEconomy?: boolean;
}

export interface ClinicMember {
  userId: string;
  userName: string | null;
  role: ClinicRole;
  department: string | null;
  canSeeClinical: boolean;
}

export interface SaveMemberInput {
  userId: string;
  role: ClinicRole;
  department: string | null;
  canSeeClinical: boolean;
}

export interface FormField {
  key: string;
  label: string;
  type: FormFieldType;
  options?: string[];
}

export type FormValues = Record<string, string | number | boolean>;

export interface ClinicServiceItem {
  id: string;
  name: string;
  department: string | null;
  durationMinutes: number;
  price: number;
  depositAmount: number;
  followUpDays: number | null;
  formFields: FormField[];
  consentText: string | null;
  consentVersion: number;
  isActive: boolean;
}

export type SaveServiceInput = Omit<
  ClinicServiceItem,
  'id' | 'consentVersion'
> & { id?: string };

export interface Visit {
  id: string;
  contactId: string;
  contactName: string | null;
  doctorUserId: string;
  doctorName: string | null;
  serviceId: string;
  serviceName: string | null;
  source: VisitSource;
  status: VisitStatus;
  visitDay: string;
  checkedInAt: string;
  startedAt: string | null;
  endedAt: string | null;
  frontNote: string | null;
  amountDue: number;
  needsNextBooking: boolean;
  nextInDays: number | null;
  invoiceId: string | null;
  nextBookingId: string | null;
  bookingId: string | null;
  referralId: string | null;
}

export interface CheckInInput {
  contactId: string;
  doctorUserId: string;
  serviceId: string;
  note?: string;
}

export interface FinishVisitInput {
  isBilled: boolean;
  extraAmount?: number;
  nextInDays?: number | null;
}

export interface ClinicRecord {
  visitId: string;
  contactId: string;
  doctorUserId: string;
  doctorName: string | null;
  findings: string | null;
  actions: string | null;
  followUp: string | null;
  formData: FormValues;
  isConfidential: boolean;
  updatedAt: string;
}

export interface SaveRecordInput {
  findings: string | null;
  actions: string | null;
  followUp: string | null;
  formData: FormValues;
  isConfidential: boolean;
}

export interface Consent {
  id: string;
  serviceId: string | null;
  visitId: string | null;
  title: string;
  body: string;
  version: number;
  signedByName: string;
  signedAt: string;
  recordedByName: string | null;
  accessLevel: ConsentLevel;
}

export interface AddConsentInput {
  serviceId?: string;
  title?: string;
  body?: string;
  signedByName: string;
  accessLevel: ConsentLevel;
}

export interface Referral {
  id: string;
  contactId: string;
  contactName: string | null;
  fromVisitId: string;
  fromName: string | null;
  toUserId: string | null;
  toName: string | null;
  toDepartment: string | null;
  serviceId: string | null;
  reason: string;
  status: ReferralStatus;
  visitId: string | null;
  createdAt: string;
}

export interface CreateReferralInput {
  toUserId?: string;
  toDepartment?: string;
  serviceId?: string;
  reason: string;
}

export interface Booking {
  id: string;
  appointmentId: string;
  contactId: string;
  contactName: string | null;
  doctorUserId: string;
  doctorName: string | null;
  serviceId: string;
  serviceName: string | null;
  startsAt: string;
  endsAt: string;
  status: BookingStatus;
  depositAmount: number;
  depositStatus: DepositStatus;
  rescheduleCount: number;
}

export interface CancelResult extends Booking {
  isLate: boolean;
  fee: number;
  refund: number;
  offered: number;
}

export interface CreateBookingInput {
  contactId: string;
  doctorUserId: string;
  serviceId: string;
  startsAt: string;
  depositPaid?: number;
  waitlistId?: string;
}

export interface WaitlistRow {
  id: string;
  contactId: string;
  contactName: string | null;
  doctorUserId: string | null;
  doctorName: string | null;
  serviceId: string | null;
  serviceName: string | null;
  note: string | null;
  status: WaitlistStatus;
  offeredStartsAt: string | null;
  createdAt: string;
}

export interface AddWaitlistInput {
  contactId: string;
  doctorUserId?: string;
  serviceId?: string;
  note?: string;
}

export interface WalletEntry {
  id: string;
  kind: WalletEntryKind;
  amount: number;
  relatedType: string | null;
  relatedId: string | null;
  note: string | null;
  userName: string | null;
  createdAt: string;
}

export interface Wallet {
  contactId: string;
  balance: number;
  entries: WalletEntry[];
}

export interface WalletEntryInput {
  kind: WalletEntryKind;
  amount: number;
  note?: string;
}

export interface AccessLogRow {
  userName: string | null;
  target: string;
  targetId: string | null;
  at: string;
}

export interface PatientFile {
  contactId: string;
  contactName: string | null;
  canSeeClinical: boolean;
  visits: Visit[];
  records: ClinicRecord[];
  consents: Consent[];
  referrals: Referral[];
  bookings: Booking[];
  walletBalance: number;
}
