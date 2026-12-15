import {
  badRequestResponse,
  createdResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
  unauthorizedResponse,
} from '@modules/base/swagger/use-case/util';

const STAFF = 'OWNER and MANAGER.';
const PUBLIC =
  'No staff login. Sets the crm_portal_access and crm_portal_refresh cookies.';
const CUSTOMER =
  'Customer portal: needs the portal access cookie (or Bearer portal token).';

export const listPortalAccountsEndpoint = () =>
  describeEndpoint(
    'Portal accounts',
    `${STAFF} Customer logins, newest first.`,
    [okResponse('A page of accounts.')]
  );

export const invitePortalAccountEndpoint = () =>
  describeEndpoint(
    'Invite a contact to the portal',
    `${STAFF} Creates the account and SMSes a link (valid 72 hours) where the customer sets a password (21.02). The link is also returned once.`,
    [
      createdResponse('The account and link.'),
      badRequestResponse('No phone, or already invited.'),
      notFoundResponse(),
    ]
  );

export const resendPortalInviteEndpoint = () =>
  describeEndpoint(
    'Send a new invite link',
    `${STAFF} Before the first login only; the old link stops working.`,
    [okResponse('The account and link.'), notFoundResponse()]
  );

export const setPortalAccountStatusEndpoint = () =>
  describeEndpoint(
    'Close or reopen a portal account',
    `${STAFF} Closing ends every session at once.`,
    [okResponse('The account.'), notFoundResponse()]
  );

export const portalAccountSessionsEndpoint = () =>
  describeEndpoint('Sessions of a portal account', STAFF, [
    okResponse('Open sessions.'),
    notFoundResponse(),
  ]);

export const revokePortalAccountSessionsEndpoint = () =>
  describeEndpoint('End all sessions of a portal account', STAFF, [
    okResponse('Done.'),
    notFoundResponse(),
  ]);

export const acceptPortalInviteEndpoint = () =>
  describeEndpoint(
    'Accept an invite',
    `${PUBLIC} Sets the password and signs in.`,
    [okResponse('Signed in.'), badRequestResponse('Link invalid or expired.')]
  );

export const portalLoginEndpoint = () =>
  describeEndpoint(
    'Portal login',
    `${PUBLIC} Tenant slug, phone and password. Five wrong passwords lock the account for 15 minutes.`,
    [okResponse('Signed in.'), unauthorizedResponse()]
  );

export const portalRefreshEndpoint = () =>
  describeEndpoint(
    'Refresh the portal session',
    `${PUBLIC} Uses the refresh cookie and rotates it.`,
    [okResponse('New cookies.'), unauthorizedResponse()]
  );

export const portalLogoutEndpoint = () =>
  describeEndpoint(
    'Portal logout',
    'Ends this session and clears the cookies.',
    [okResponse('Done.')]
  );

export const portalResetRequestEndpoint = () =>
  describeEndpoint(
    'Ask for a reset code',
    'SMSes a 6-digit code valid 15 minutes. Same answer whether or not the phone has an account.',
    [okResponse('Done.')]
  );

export const portalResetConfirmEndpoint = () =>
  describeEndpoint(
    'Set a new password with the code',
    'Five wrong codes void it. Ends every session.',
    [okResponse('Done.'), badRequestResponse('Code invalid or expired.')]
  );

export const portalProfileEndpoint = () =>
  describeEndpoint(
    'My profile',
    `${CUSTOMER} Name, phone and the published fields (21.11).`,
    [okResponse('The profile.'), unauthorizedResponse()]
  );

export const portalFilesEndpoint = () =>
  describeEndpoint(
    'My published files',
    `${CUSTOMER} Only files staff published (21.11).`,
    [okResponse('The files.'), unauthorizedResponse()]
  );

export const portalDownloadEndpoint = () =>
  describeEndpoint('Download a published file', CUSTOMER, [
    okResponse('The file.'),
    notFoundResponse(),
  ]);

export const portalSessionsEndpoint = () =>
  describeEndpoint('My sessions', CUSTOMER, [okResponse('Open sessions.')]);

export const portalRevokeSessionEndpoint = () =>
  describeEndpoint('End one of my sessions', CUSTOMER, [
    okResponse('Done.'),
    notFoundResponse(),
  ]);

export const portalChangePasswordEndpoint = () =>
  describeEndpoint(
    'Change my password',
    `${CUSTOMER} Ends my other sessions.`,
    [okResponse('Done.'), badRequestResponse('Current password wrong.')]
  );

export const portalNoticesEndpoint = () =>
  describeEndpoint(
    'My notices',
    `${CUSTOMER} The last 50: a new study plan, an upcoming session, a counselor's reply (21.08).`,
    [okResponse('The notices.'), unauthorizedResponse()]
  );

export const portalNoticesReadEndpoint = () =>
  describeEndpoint('Mark my notices read', CUSTOMER, [
    okResponse('Marked.'),
    unauthorizedResponse(),
  ]);
