import {
  badRequestResponse,
  conflictResponse,
  createdResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const MANAGERS = 'OWNER and MANAGER.';
const STAFF =
  'Any staff role. Agents see what they own (and jobs with a step for them); managers see all.';
const OWNER_OR_MANAGER = 'The owner of the record or a manager.';
const CUSTOMER = 'Portal customer (portal cookie); only their own records.';

export const listChecklistsEndpoint = () =>
  describeEndpoint('Service checklists', STAFF, [okResponse('Loaded.')]);

export const saveChecklistEndpoint = () =>
  describeEndpoint(
    'Save a service checklist',
    `${MANAGERS} The steps a kind of service goes through (25.16).`,
    [
      okResponse('Saved.'),
      createdResponse('Created.'),
      notFoundResponse('No such checklist.'),
    ]
  );

export const listJobsEndpoint = () =>
  describeEndpoint(
    'Service jobs',
    `${STAFF} scope mine | all (managers); filter by contact or status.`,
    [okResponse('A page, newest first.')]
  );

export const getJobEndpoint = () =>
  describeEndpoint('One service job', STAFF, [
    okResponse('Loaded with its steps.'),
    notFoundResponse('No such job, or not visible to the caller.'),
  ]);

export const createJobEndpoint = () =>
  describeEndpoint(
    'Start a service job',
    `${STAFF} Steps come from the body or from a checklist; a step can name who does it. needsConfirmation asks the customer to confirm in the portal (25.17).`,
    [
      createdResponse('Created.'),
      badRequestResponse('An owner or assignee is not an active member.'),
      notFoundResponse('No such contact or checklist.'),
    ]
  );

export const updateStepEndpoint = () =>
  describeEndpoint(
    'Tick a step',
    `${OWNER_OR_MANAGER} Or the step's assignee. Saves who did it, when, and the result (25.16).`,
    [
      okResponse('The job.'),
      conflictResponse('The job is no longer open.'),
      forbiddenResponse('Not the owner, a manager or the assignee.'),
      notFoundResponse('No such job or step.'),
    ]
  );

export const finishJobEndpoint = () =>
  describeEndpoint(
    'Finish a service job',
    `${OWNER_OR_MANAGER} Every step must be done. Then it waits for the customer, or is confirmed at once when no confirmation is needed.`,
    [
      okResponse('The job.'),
      conflictResponse('Steps left or the job is not open.'),
      forbiddenResponse('Not the owner or a manager.'),
    ]
  );

export const cancelJobEndpoint = () =>
  describeEndpoint('Cancel a service job', OWNER_OR_MANAGER, [
    okResponse('The job.'),
    forbiddenResponse('Not the owner or a manager.'),
  ]);

export const listSessionsEndpoint = () =>
  describeEndpoint(
    'Group sessions',
    `${STAFF} isUpcoming for scheduled ones; contactId for the sessions a person is booked in (25.18).`,
    [okResponse('A page.')]
  );

export const getSessionEndpoint = () =>
  describeEndpoint('One group session', STAFF, [
    okResponse('With attendees, attendance and credits left.'),
    notFoundResponse('No such session.'),
  ]);

export const saveSessionEndpoint = () =>
  describeEndpoint(
    'Save a group session',
    `${STAFF} Editing needs the owner or a manager.`,
    [
      okResponse('Saved.'),
      createdResponse('Created.'),
      conflictResponse('Capacity below the people already booked.'),
      forbiddenResponse('Not the owner or a manager.'),
    ]
  );

export const addAttendeeEndpoint = () =>
  describeEndpoint(
    'Book a person into a session',
    `${OWNER_OR_MANAGER} Optionally from a prepaid credit of that person.`,
    [
      okResponse('The session.'),
      conflictResponse('Full, cancelled, already booked or credit used up.'),
      badRequestResponse('The credit belongs to another contact.'),
    ]
  );

export const attendanceEndpoint = () =>
  describeEndpoint(
    'Mark attendance',
    `${OWNER_OR_MANAGER} Present takes one session from the credit; any other status gives it back.`,
    [
      okResponse('The session.'),
      conflictResponse('The credit is used up.'),
      notFoundResponse('No such attendee.'),
    ]
  );

export const removeAttendeeEndpoint = () =>
  describeEndpoint('Remove a person from a session', OWNER_OR_MANAGER, [
    okResponse('The session; a used credit is given back.'),
  ]);

export const listCreditsEndpoint = () =>
  describeEndpoint('Credits of a contact', STAFF, [okResponse('Loaded.')]);

export const addCreditEndpoint = () =>
  describeEndpoint(
    'Give a contact prepaid sessions',
    `${STAFF} The contact must be visible to the caller.`,
    [createdResponse('Created.'), notFoundResponse('No such contact.')]
  );

export const listDocumentsEndpoint = () =>
  describeEndpoint(
    'Document requests',
    `${STAFF} Filter by contact or status (25.29).`,
    [okResponse('A page.')]
  );

export const getDocumentEndpoint = () =>
  describeEndpoint('One document request', OWNER_OR_MANAGER, [
    okResponse('With each item, its file or text and review.'),
    notFoundResponse('No such request.'),
  ]);

export const createDocumentEndpoint = () =>
  describeEndpoint(
    'Ask a customer for documents',
    `${STAFF} Items are files or short answers; the customer sends them in the portal.`,
    [createdResponse('Created.'), notFoundResponse('No such contact.')]
  );

export const reviewItemEndpoint = () =>
  describeEndpoint(
    'Accept or reject an item',
    `${OWNER_OR_MANAGER} A rejection needs a note that tells the customer what to fix.`,
    [
      okResponse('The request.'),
      badRequestResponse('Rejected without a note.'),
      notFoundResponse('No such request or item.'),
    ]
  );

export const readThreadEndpoint = () =>
  describeEndpoint(
    'Messages under a record',
    `${STAFF} The record's staff or a manager. Types: service_job, document_request, and those add-ons register (25.25).`,
    [
      okResponse('Oldest first.'),
      badRequestResponse('This record type has no thread.'),
      notFoundResponse('No such record, or not yours.'),
    ]
  );

export const postThreadEndpoint = () =>
  describeEndpoint('Answer under a record', STAFF, [
    createdResponse('The thread.'),
    notFoundResponse('No such record, or not yours.'),
  ]);

export const portalServicesEndpoint = () =>
  describeEndpoint(
    'My services',
    `${CUSTOMER} Jobs to confirm, document requests, booked group sessions and credits.`,
    [okResponse('Loaded.')]
  );

export const portalAnswerEndpoint = () =>
  describeEndpoint(
    'Confirm or dispute a service',
    `${CUSTOMER} Saves the time and a note and tells the owner (25.17).`,
    [
      okResponse('The job.'),
      conflictResponse('The job is not waiting for an answer.'),
      notFoundResponse('No such job of this customer.'),
    ]
  );

export const portalItemEndpoint = () =>
  describeEndpoint(
    'Send one document item',
    `${CUSTOMER} A short text, or one file as multipart field "file". The owner is told.`,
    [
      okResponse('The request.'),
      badRequestResponse('Wrong kind, type or size.'),
      conflictResponse('The item is already accepted.'),
      notFoundResponse('No such request or item.'),
    ]
  );

export const portalThreadEndpoint = () =>
  describeEndpoint(
    'Messages under my record',
    `${CUSTOMER} Read or write under a job, a document request or a study plan (25.25).`,
    [
      okResponse('Oldest first.'),
      notFoundResponse('Not this customer’s record.'),
    ]
  );
