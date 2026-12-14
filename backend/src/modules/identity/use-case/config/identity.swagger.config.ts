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
