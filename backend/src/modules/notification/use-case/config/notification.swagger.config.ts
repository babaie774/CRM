import {
  describeEndpoint,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const SCOPE = 'Tenant users. Only the caller own notifications.';

export const listNotificationsEndpoint = () =>
  describeEndpoint(
    'My notifications',
    `${SCOPE} Newest first; isUnreadOnly filters.`,
    [okResponse('A page of notifications.')]
  );

export const unreadCountEndpoint = () =>
  describeEndpoint('Unread count', `${SCOPE} For the bell badge.`, [
    okResponse('The count.'),
  ]);

export const markReadEndpoint = () =>
  describeEndpoint('Mark one read', SCOPE, [okResponse('Marked.')]);

export const markAllReadEndpoint = () =>
  describeEndpoint('Mark all read', SCOPE, [okResponse('Marked.')]);
