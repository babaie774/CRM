import {
  createdResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const SCOPE =
  'Tenant users. Only the author or an OWNER / MANAGER may change or delete an entry.';

export const listActivitiesEndpoint = () =>
  describeEndpoint(
    'Timeline',
    'Tenant users. Notes, calls, meetings and messages of a contact or of a related record, newest first.',
    [okResponse('A page of activities.')]
  );

export const createActivityEndpoint = () =>
  describeEndpoint(
    'Log an activity',
    'Tenant users. Needs contactId or relatedType + relatedId. Updates the contact last activity time.',
    [createdResponse('The activity.'), notFoundResponse('Contact not found.')]
  );

export const updateActivityEndpoint = () =>
  describeEndpoint('Edit an activity', SCOPE, [
    okResponse('The activity.'),
    forbiddenResponse(),
    notFoundResponse(),
  ]);

export const deleteActivityEndpoint = () =>
  describeEndpoint('Delete an activity', SCOPE, [
    okResponse('Deleted.'),
    forbiddenResponse(),
    notFoundResponse(),
  ]);
