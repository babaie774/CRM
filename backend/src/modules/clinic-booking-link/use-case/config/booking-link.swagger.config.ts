import {
  badRequestResponse,
  createdResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const MANAGERS = 'OWNER and MANAGER, clinic add-on (28.15).';

export const listBookingLinksEndpoint = () =>
  describeEndpoint(
    'Online booking links',
    `${MANAGERS} Paziresh24, Nobat and other sites, with their bookings and free-time addresses, counts and last error. The secret is reported only as set or not.`,
    [okResponse('The links.')]
  );

export const saveBookingLinkEndpoint = () =>
  describeEndpoint(
    'Save an online booking link',
    `${MANAGERS} Needs a shared secret of 16 characters or more, an active clinic service, clinic doctors with their ids on the site, and working hours in Tehran time.`,
    [
      createdResponse('The link.'),
      badRequestResponse('Missing secret, bad hours, or not a doctor.'),
      notFoundResponse('No such link or service.'),
    ]
  );

export const deleteBookingLinkEndpoint = () =>
  describeEndpoint('Delete an online booking link', MANAGERS, [
    okResponse('Deleted.'),
    notFoundResponse('No such link.'),
  ]);

export const bookingLinkEventsEndpoint = () =>
  describeEndpoint(
    'Bookings received by a link',
    `${MANAGERS} Newest first: booked, cancelled, duplicate or failed, with the reason.`,
    [okResponse('A page of events.'), notFoundResponse('No such link.')]
  );

export const bookingLinkWebhookEndpoint = () =>
  describeEndpoint(
    'Online booking webhook',
    'No login; x-webhook-secret header. JSON { id, status (booked or cancelled), name, phone, doctorRef, startsAt } or { bookings: [...] }. Each id books once on the clinic calendar; a cancel with the same id frees the time.',
    [
      okResponse('What happened to the bookings.'),
      forbiddenResponse('Wrong secret.'),
      notFoundResponse('Unknown or inactive link.'),
    ]
  );

export const bookingLinkSlotsEndpoint = () =>
  describeEndpoint(
    'Free times for the booking site',
    'No login; x-webhook-secret header. Free times of each linked doctor for the linked service, in the working hours of the link.',
    [
      okResponse('The free times.'),
      forbiddenResponse('Wrong secret.'),
      notFoundResponse('Unknown or inactive link.'),
    ]
  );
