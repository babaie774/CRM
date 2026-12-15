import {
  badRequestResponse,
  conflictResponse,
  createdResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const SCOPE = 'Tenant users. The calendar is shared inside the tenant.';

export const rangeAppointmentsEndpoint = () =>
  describeEndpoint(
    'Appointment calendar',
    `${SCOPE} Appointments that overlap [from, to), at most 62 days and 500 rows, by start time (17.05). Filters: provider, contact, status.`,
    [okResponse('The appointments.'), badRequestResponse('Bad range.')]
  );

export const getAppointmentEndpoint = () =>
  describeEndpoint('Get an appointment', SCOPE, [
    okResponse('The appointment.'),
    notFoundResponse(),
  ]);

export const createAppointmentEndpoint = () =>
  describeEndpoint(
    'Book an appointment',
    `${SCOPE} The provider (defaults to the caller) must be free: an active appointment that overlaps is refused (24.10). With reminderMinutes the contact gets an SMS that long before the start (17.09).`,
    [
      createdResponse('The appointment.'),
      badRequestResponse('Times or provider invalid.'),
      conflictResponse('The provider is busy.'),
    ]
  );

export const updateAppointmentEndpoint = () =>
  describeEndpoint(
    'Reschedule an appointment',
    `${SCOPE} Same checks as booking. A new time re-arms the SMS reminder. Closed appointments are read-only.`,
    [okResponse('The appointment.'), conflictResponse('The provider is busy.')]
  );

export const statusAppointmentEndpoint = () =>
  describeEndpoint(
    'Change appointment status',
    `${SCOPE} booked -> confirmed or cancelled; attended or no_show only after the start (17.06), and attendance can be corrected later.`,
    [okResponse('The appointment.'), badRequestResponse('Not allowed now.')]
  );

export const deleteAppointmentEndpoint = () =>
  describeEndpoint('Delete an appointment', 'OWNER and MANAGER only.', [
    okResponse('Deleted.'),
    notFoundResponse(),
  ]);
