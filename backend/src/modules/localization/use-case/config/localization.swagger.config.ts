import {
  badRequestResponse,
  describeEndpoint,
  forbiddenResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

export const localeOptionsEndpoint = () =>
  describeEndpoint(
    'Language and time options',
    'Any signed-in user. Interface languages, calendars, currencies and time zones.',
    [okResponse('The options.')]
  );

export const organizationLocaleEndpoint = () =>
  describeEndpoint(
    'Organization language and time',
    'Any signed-in user. The organization default; Persian, Asia/Tehran, Jalali and toman until a manager saves one.',
    [okResponse('The settings.')]
  );

export const saveOrganizationLocaleEndpoint = () =>
  describeEndpoint(
    'Save organization language and time',
    'OWNER and MANAGER. Language, time zone, calendar and currency of the whole organization (23.10).',
    [
      okResponse('Saved.'),
      badRequestResponse('Unknown time zone.'),
      forbiddenResponse(),
    ]
  );

export const myLocaleEndpoint = () =>
  describeEndpoint(
    'My language and time',
    'Any signed-in user. The settings in force for this user: their own language and time zone where set, the organization values otherwise.',
    [okResponse('The settings.')]
  );

export const saveMyLocaleEndpoint = () =>
  describeEndpoint(
    'Save my language and time',
    'Any signed-in user. Null on a field goes back to the organization value.',
    [okResponse('Saved.'), badRequestResponse('Unknown time zone.')]
  );
