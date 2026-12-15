import {
  badRequestResponse,
  conflictResponse,
  createdResponse,
  describeEndpoint,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const MANAGERS = 'OWNER and MANAGER.';
const EVERYONE = 'Every user of the business.';

export const setupIndustriesEndpoint = () =>
  describeEndpoint(
    'Ready-made setups',
    `${MANAGERS} Clinic, school and call center, the parts the business's packages would install and what is installed already (11.13).`,
    [okResponse('The setups.')]
  );

export const installSetupEndpoint = () =>
  describeEndpoint(
    'Install a ready-made setup',
    `${MANAGERS} Adds the business's fields, message templates, sales pipeline, website form and, by package, clinic services with consent texts, a course record type and classes, or a call list; with samples also sample contacts, deals and classes. Nothing that exists by name is changed. A part that fails is listed; the rest stay.`,
    [
      createdResponse('What was installed.'),
      badRequestResponse('Unknown business type.'),
      conflictResponse('This setup is installed already.'),
    ]
  );

export const removeSamplesEndpoint = () =>
  describeEndpoint(
    'Remove the sample data',
    `${MANAGERS} Moves every sample contact, deal and class of the installed setups to the bin; real records stay.`,
    [okResponse('How many went.'), badRequestResponse('No samples left.')]
  );

export const startChecklistEndpoint = () =>
  describeEndpoint(
    'Getting started',
    `${EVERYONE} Steps (setup, users, contacts, sms, first_sale) read from the data, and the percent done (15.15).`,
    [okResponse('The checklist.')]
  );

export const guidesEndpoint = () =>
  describeEndpoint(
    'Closed page guides',
    `${EVERYONE} Keys of the page guides this user closed (15.10).`,
    [okResponse('The keys.')]
  );

export const dismissGuideEndpoint = () =>
  describeEndpoint(
    'Close a page guide',
    `${EVERYONE} It stays closed for this user.`,
    [okResponse('Closed.'), badRequestResponse('Bad key.')]
  );

export const resetGuidesEndpoint = () =>
  describeEndpoint('Show page guides again', EVERYONE, [okResponse('Reset.')]);
