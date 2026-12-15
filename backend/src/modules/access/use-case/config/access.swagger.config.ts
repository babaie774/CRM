import {
  badRequestResponse,
  conflictResponse,
  createdResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const READ = 'OWNER and MANAGER.';
const CHANGE =
  'OWNER, or a MANAGER without a custom role, so a limited role can never widen itself.';

export const accessOptionsEndpoint = () =>
  describeEndpoint(
    'Access matrix options',
    `${READ} Sections, actions, data scopes, fields each section can hide, and the four starting roles of 12.01.`,
    [okResponse('The options.')]
  );

export const listRolesEndpoint = () =>
  describeEndpoint('Custom roles', `${READ} With how many users each has.`, [
    okResponse('The roles.'),
  ]);

export const saveRoleEndpoint = () =>
  describeEndpoint(
    'Save a custom role',
    `${CHANGE} Per section: allowed actions (view, create, edit, delete, export) and data scope (own, team, branch, org); a section left out is closed. Hidden fields are cut from every answer of that section.`,
    [
      okResponse('Saved.'),
      createdResponse('Created.'),
      badRequestResponse(
        'Unknown section, action, scope or field; base role not MANAGER or AGENT; 30 roles.'
      ),
      forbiddenResponse('Not the owner or a full manager.'),
      conflictResponse('The name is taken.'),
    ]
  );

export const deleteRoleEndpoint = () =>
  describeEndpoint('Delete a custom role', CHANGE, [
    okResponse('Deleted.'),
    notFoundResponse('No such role.'),
    conflictResponse('Users still work with it.'),
  ]);

export const listAssignmentsEndpoint = () =>
  describeEndpoint(
    'Who has which custom role',
    `${READ} Users not listed work with their built-in role.`,
    [okResponse('The assignments.')]
  );

export const assignRoleEndpoint = () =>
  describeEndpoint(
    "Set a user's custom role",
    `${CHANGE} Null takes it back. The owner keeps full rights.`,
    [
      okResponse('Saved; applies within 30 seconds.'),
      badRequestResponse('Not an active member, or the owner.'),
      notFoundResponse('No such role.'),
    ]
  );

export const listUnitsEndpoint = () =>
  describeEndpoint(
    'Branches and units',
    'Any staff member. A flat list with parentId and member ids; the panel draws the tree.',
    [okResponse('The units.')]
  );

export const saveUnitEndpoint = () =>
  describeEndpoint(
    'Save a branch or unit',
    `${CHANGE} At most 5 levels and 200 units.`,
    [
      okResponse('Saved.'),
      createdResponse('Created.'),
      badRequestResponse('The parent makes a loop or the tree too deep.'),
      notFoundResponse('No such unit or parent.'),
    ]
  );

export const deleteUnitEndpoint = () =>
  describeEndpoint('Delete a branch or unit', CHANGE, [
    okResponse('Deleted.'),
    notFoundResponse('No such unit.'),
    conflictResponse('It still has units under it.'),
  ]);

export const setMembersEndpoint = () =>
  describeEndpoint(
    'Set who works in a unit',
    `${CHANGE} Replaces the list. A user may be in several units; branch scope covers the units below theirs.`,
    [
      okResponse('Saved.'),
      badRequestResponse('A user is not an active member.'),
      notFoundResponse('No such unit.'),
    ]
  );
