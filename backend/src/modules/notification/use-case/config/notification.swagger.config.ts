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

export const notificationSettingsEndpoint = () =>
  describeEndpoint(
    'My notification settings',
    `${SCOPE} Every kind, the essential ones that always arrive, and the kinds I muted (15.06).`,
    [okResponse('The settings.')]
  );

export const saveNotificationSettingsEndpoint = () =>
  describeEndpoint(
    'Save my notification settings',
    `${SCOPE} Essential kinds in the list are ignored.`,
    [okResponse('Saved.')]
  );
