import { ApiEndpointDescriptor } from '@modules/base/swagger/domain/interface';

import { HttpStatus } from '@nestjs/common';

const describe = (
  summary: string,
  description: string,
  responses: ApiEndpointDescriptor['responses']
): ApiEndpointDescriptor => ({ summary, description, responses });

const OK = (description: string) => ({ status: HttpStatus.OK, description });
const CREATED = (description: string) => ({
  status: HttpStatus.CREATED,
  description,
});
const FORBIDDEN = {
  status: HttpStatus.FORBIDDEN,
  description: 'Role not allowed.',
};
const NOT_FOUND = {
  status: HttpStatus.NOT_FOUND,
  description: 'Not found in the caller tenant.',
};
const CONFLICT = (description: string) => ({
  status: HttpStatus.CONFLICT,
  description,
});

export const loginEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Log in',
    'Public. With tenantSlug a tenant user logs in, without it platform staff. Sets the httpOnly crm_access and crm_refresh cookies and returns the profile. Failed attempts are written to the security log.',
    [
      OK('Logged in; cookies set.'),
      {
        status: HttpStatus.UNAUTHORIZED,
        description: 'Wrong phone, password or organisation.',
      },
      {
        status: HttpStatus.FORBIDDEN,
        description: 'Tenant subscription inactive.',
      },
    ]
  );

export const refreshEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Refresh the access token',
    'Public. Reads the crm_refresh cookie, rotates it and sets new cookies. Packages and role are read again, so changes apply here.',
    [
      OK('New cookies set.'),
      {
        status: HttpStatus.UNAUTHORIZED,
        description: 'Session expired or revoked.',
      },
    ]
  );

export const logoutEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Log out',
    'Public. Revokes the current session and clears the cookies.',
    [OK('Logged out.')]
  );

export const profileEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Current user',
    'Logged-in users. Profile, tenant and active packages.',
    [OK('The profile.')]
  );

export const sessionsEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'My sessions',
    'Logged-in users. Devices where this user is logged in (12.10).',
    [OK('Active sessions.')]
  );

export const revokeSessionEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Log a device out',
    'Logged-in users. Revokes one of their own sessions.',
    [OK('Revoked.'), NOT_FOUND]
  );

export const changePasswordEndpoint = (): ApiEndpointDescriptor =>
  describe('Change my password', 'Logged-in tenant users.', [
    OK('Changed.'),
    {
      status: HttpStatus.BAD_REQUEST,
      description: 'Current password is wrong.',
    },
  ]);

export const listUsersEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'List users',
    'OWNER and MANAGER. Search by name or phone, filter by team or active state.',
    [OK('A page of users.'), FORBIDDEN]
  );

export const userOptionsEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'User picker',
    'Logged-in tenant users. Active users of the tenant for owner and assignee pickers.',
    [OK('Users, by name.')]
  );

export const createUserEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Create a user',
    'OWNER and MANAGER. Only an OWNER may create another OWNER. Fails at the seat limit of the subscription.',
    [
      CREATED('The new user.'),
      FORBIDDEN,
      CONFLICT('Phone taken or seat limit reached.'),
    ]
  );

export const updateUserEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Update a user',
    'OWNER and MANAGER. Deactivating a user logs out all of their devices. Changes go to the history.',
    [OK('The user.'), FORBIDDEN, NOT_FOUND]
  );

export const resetPasswordEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Set a user password',
    'OWNER and MANAGER. Logs out all devices of that user.',
    [OK('Password set.'), FORBIDDEN, NOT_FOUND]
  );

export const createUserSupportEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Create a user in a tenant',
    'Platform staff (ADMIN, SUPPORT). Used to add the first OWNER of a new tenant.',
    [CREATED('The new user.'), CONFLICT('Phone taken or seat limit reached.')]
  );

export const listTeamsEndpoint = (): ApiEndpointDescriptor =>
  describe('List teams', 'Logged-in tenant users.', [OK('Teams, by name.')]);

export const saveTeamEndpoint = (): ApiEndpointDescriptor =>
  describe('Create or update a team', 'OWNER and MANAGER.', [
    OK('The team.'),
    FORBIDDEN,
    CONFLICT('Name taken.'),
  ]);

export const deleteTeamEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Delete a team',
    'OWNER and MANAGER. Moves the team to the recycle bin.',
    [OK('Deleted.'), FORBIDDEN, NOT_FOUND]
  );

const SUPPORT_STAFF = 'Platform staff (ADMIN, SUPPORT).';
const BAD_STATE = (description: string) => ({
  status: HttpStatus.BAD_REQUEST,
  description,
});

export const requestSupportAccessEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Ask to enter a tenant',
    `${SUPPORT_STAFF} Sends a request with a reason and the hours needed; the tenant owner approves or denies it (29.06).`,
    [
      CREATED('The pending request.'),
      CONFLICT('An open request or a valid approval already exists.'),
    ]
  );

export const staffSupportAccessListEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'My support access requests',
    `${SUPPORT_STAFF} Requests of the caller, newest first; filter by tenant or status.`,
    [OK('A page of requests.')]
  );

export const enterSupportAccessEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Enter a tenant panel',
    `${SUPPORT_STAFF} Replaces the login cookies with a tenant session as MANAGER until the approval ends. Recorded as a login in the tenant security log.`,
    [
      OK('The profile of the support session.'),
      BAD_STATE('Not approved, or the approval is over.'),
      NOT_FOUND,
    ]
  );

export const tenantSupportAccessListEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Support access to this business',
    'OWNER and MANAGER. Requests from platform support, with when they entered.',
    [OK('A page of requests.')]
  );

export const decideSupportAccessEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Approve, deny or revoke support access',
    'OWNER. Approval starts the clock; revoking also closes the open support sessions.',
    [OK('The request.'), BAD_STATE('Wrong state for this step.'), NOT_FOUND]
  );

export const twoFactorStatusEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'My two-step sign-in',
    'Tenant users. Whether it is on, and whether the organization requires it for my role.',
    [OK('Status.')]
  );

export const twoFactorSetupEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Start two-step sign-in setup',
    'Tenant users. Makes a new secret for an authenticator app. It is not active until confirmed with a code.',
    [OK('Secret and otpauth link.'), CONFLICT('Already on.')]
  );

export const twoFactorEnableEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Turn on two-step sign-in',
    'Tenant users. Confirms a 6-digit code from the app; after this, sign-in asks for a code (401 TWO_FACTOR_REQUIRED without one).',
    [
      OK('On.'),
      {
        status: HttpStatus.BAD_REQUEST,
        description: 'Wrong code or no setup.',
      },
    ]
  );

export const twoFactorDisableEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Turn off two-step sign-in',
    'Tenant users, with their password. Refused when the organization requires it for the role.',
    [
      OK('Off.'),
      { status: HttpStatus.BAD_REQUEST, description: 'Wrong password.' },
      FORBIDDEN,
    ]
  );
