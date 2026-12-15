import {
  badRequestResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const STAFF = 'Clinic add-on; staff.';
const MANAGERS = 'Clinic add-on; OWNER and MANAGER.';
const CLINICAL =
  'Clinic add-on; staff whose clinic role can see clinical data (doctors, nurses, or members allowed by a manager).';
const INVALID = badRequestResponse('Input invalid or step not allowed.');
const VISIT_404 = notFoundResponse('Visit not found.');
const BOOKING_404 = notFoundResponse('Booking not found.');
const PATIENT_404 = notFoundResponse('Patient not found or not mine.');
const DENIED = forbiddenResponse('No access to clinical data.');

const staff = (title: string, text: string, ok: string, extra = [INVALID]) =>
  describeEndpoint(title, `${STAFF} ${text}`, [okResponse(ok), ...extra]);
const managers = (title: string, text: string, ok: string, extra = [INVALID]) =>
  describeEndpoint(title, `${MANAGERS} ${text}`, [okResponse(ok), ...extra]);
const clinical = (title: string, text: string, ok: string, extra = [DENIED]) =>
  describeEndpoint(title, `${CLINICAL} ${text}`, [okResponse(ok), ...extra]);

export const getClinicSettingsEndpoint = () =>
  staff(
    'Clinic settings',
    'Queue steps, cancel window, late-cancel fee, reschedule limit, waiting-list offers.',
    'The settings.',
    []
  );
export const saveClinicSettingsEndpoint = () =>
  managers(
    'Save clinic settings',
    'Replaces every field sent.',
    'The settings.'
  );
export const listMembersEndpoint = () =>
  staff(
    'Clinic staff',
    'Each member with role and department.',
    'Members.',
    []
  );
export const saveMemberEndpoint = () =>
  managers(
    'Set a clinic role',
    'Doctor, nurse, reception or cashier for one user of the business.',
    'The member.'
  );
export const removeMemberEndpoint = () =>
  managers(
    'Remove a clinic role',
    'The user keeps their CRM account.',
    'Removed.',
    []
  );
export const listServicesEndpoint = () =>
  staff(
    'Clinic services',
    'Price, deposit, length, follow-up days, intake form and consent text.',
    'Services.',
    []
  );
export const createServiceEndpoint = () =>
  managers(
    'Add a clinic service',
    'Form fields and consent text are optional.',
    'The service.'
  );
export const updateServiceEndpoint = () =>
  managers(
    'Change a clinic service',
    'A changed consent text gets the next version.',
    'The service.',
    [INVALID, notFoundResponse('Service not found.')]
  );
export const checkInEndpoint = () =>
  staff(
    'Check a patient in',
    'Walk-in visit, straight into the doctor queue.',
    'The visit.',
    [INVALID, PATIENT_404]
  );
export const checkInBookingEndpoint = () =>
  staff(
    'Check a booked patient in',
    'Marks the booking arrived; a paid deposit goes to the wallet.',
    'The visit.',
    [INVALID, BOOKING_404]
  );
export const queueEndpoint = () =>
  staff(
    'Clinic queue',
    'Visits of one day. A doctor sees their own queue unless another doctor is named.',
    'Visits.',
    []
  );
export const getVisitEndpoint = () =>
  staff(
    'One visit',
    'Front-desk fields only; the record is separate.',
    'The visit.',
    [VISIT_404]
  );
export const startVisitEndpoint = () =>
  staff(
    'Start a visit',
    'The visit doctor calls the patient in.',
    'The visit.',
    [INVALID, VISIT_404]
  );
export const finishVisitEndpoint = () =>
  staff(
    'Finish a visit',
    'Sets what to charge and whether a next booking is needed; reception gets the handoff.',
    'The visit.',
    [INVALID, VISIT_404]
  );
export const cancelVisitEndpoint = () =>
  staff('Cancel a visit', 'Only before it starts.', 'The visit.', [
    INVALID,
    VISIT_404,
  ]);
export const getRecordEndpoint = () =>
  clinical(
    'Visit record',
    'Findings, actions and the intake form. Confidential records only for their doctor. Every read is logged.',
    'The record, or null.',
    [DENIED, VISIT_404]
  );
export const saveRecordEndpoint = () =>
  clinical(
    'Save a visit record',
    'Visit doctor only; the form is checked against the service.',
    'The record.',
    [DENIED, INVALID, VISIT_404]
  );
export const createReferralEndpoint = () =>
  staff(
    'Refer a patient',
    'To a doctor or a department, from an open visit.',
    'The referral.',
    [INVALID, VISIT_404]
  );
export const listReferralsEndpoint = () =>
  staff('Referrals', 'Filter by status.', 'Referrals.', []);
export const acceptReferralEndpoint = () =>
  staff(
    'Accept a referral',
    'Opens a new visit with the chosen doctor.',
    'The new visit.',
    [INVALID, notFoundResponse('Referral not found.')]
  );
export const cancelReferralEndpoint = () =>
  staff('Cancel a referral', 'Only an open one.', 'The referral.', [
    INVALID,
    notFoundResponse('Referral not found.'),
  ]);
export const checkoutListEndpoint = () =>
  staff(
    'Waiting at checkout',
    'Visits with an amount due or a next booking to set.',
    'Visits.',
    []
  );
export const checkoutInvoiceEndpoint = () =>
  staff(
    'Invoice a visit',
    'Creates a draft invoice for the amount due.',
    'The visit.',
    [INVALID, VISIT_404]
  );
export const checkoutWalletEndpoint = () =>
  staff(
    'Pay from the wallet',
    'Spends the patient credit for the amount due.',
    'The visit.',
    [INVALID, VISIT_404]
  );
export const checkoutNextBookingEndpoint = () =>
  staff('Book the next visit', 'Same doctor and service.', 'The visit.', [
    INVALID,
    VISIT_404,
  ]);
export const checkoutCloseEndpoint = () =>
  staff('Close a visit', 'Ends the checkout step.', 'The visit.', [
    INVALID,
    VISIT_404,
  ]);
export const listBookingsEndpoint = () =>
  staff('Clinic bookings', 'Bookings in a time range.', 'Bookings.', []);
export const createBookingEndpoint = () =>
  staff(
    'Book a visit',
    'Makes a calendar appointment too. Confirmed once the service deposit is paid.',
    'The booking.',
    [INVALID, PATIENT_404]
  );
export const depositEndpoint = () =>
  staff('Record a deposit', 'Confirms the booking.', 'The booking.', [
    INVALID,
    BOOKING_404,
  ]);
export const rescheduleEndpoint = () =>
  staff(
    'Move a booking',
    'Limited count and not inside the cancel window, unless the clinic moves it. The old time is offered to the waiting list.',
    'The booking.',
    [INVALID, BOOKING_404]
  );
export const cancelBookingEndpoint = () =>
  staff(
    'Cancel a booking',
    'Early: deposit back as credit. Late: deposit kept or the late fee charged. The time is offered to the waiting list.',
    'The booking and what happened to the money.',
    [INVALID, BOOKING_404]
  );
export const noShowEndpoint = () =>
  staff('Mark a no-show', 'The deposit is kept.', 'The booking.', [
    INVALID,
    BOOKING_404,
  ]);
export const listWaitlistEndpoint = () =>
  staff('Waiting list', 'Filter by status.', 'Rows.', []);
export const addWaitlistEndpoint = () =>
  staff(
    'Add to the waiting list',
    'Doctor and service are optional.',
    'The row.',
    [INVALID, PATIENT_404]
  );
export const removeWaitlistEndpoint = () =>
  staff('Remove from the waiting list', '', 'The row.', [
    notFoundResponse('Row not found.'),
  ]);
export const patientFileEndpoint = () =>
  staff(
    'Patient file',
    'Visits, bookings, referrals, wallet; records only for clinical staff.',
    'The file.',
    [PATIENT_404]
  );
export const listConsentsEndpoint = () =>
  staff(
    'Consents of a patient',
    'Clinical-level ones only for clinical staff.',
    'Consents.',
    [PATIENT_404]
  );
export const addConsentEndpoint = () =>
  staff(
    'Record a signed consent',
    'Keeps the exact text and version signed.',
    'The consent.',
    [INVALID, PATIENT_404]
  );
export const getWalletEndpoint = () =>
  staff('Patient wallet', 'Balance and entries, newest first.', 'The wallet.', [
    PATIENT_404,
  ]);
export const walletEntryEndpoint = () =>
  staff(
    'Add a wallet entry',
    'Charge or refund at the desk; adjust is managers only.',
    'The wallet.',
    [INVALID, PATIENT_404]
  );
export const accessLogEndpoint = () =>
  managers(
    'Clinical access log',
    'Who opened which record of this patient.',
    'Log rows.',
    [PATIENT_404]
  );
