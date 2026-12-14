import {
  badRequestResponse,
  conflictResponse,
  createdResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const MANAGERS = 'OWNER and MANAGER, marketing add-on.';
const STAFF = 'Staff, marketing add-on.';

export const listUpsellRulesEndpoint = () =>
  describeEndpoint(
    'Upsell rules',
    `${STAFF} When a paid invoice holds the trigger product, an offer of the other product goes to the invoice owner after the set days (25.07).`,
    [okResponse('The rules.')]
  );

export const saveUpsellRuleEndpoint = () =>
  describeEndpoint('Save an upsell rule', `${MANAGERS} Returns all rules.`, [
    okResponse('Saved.'),
    createdResponse('Created.'),
    badRequestResponse('Same product twice, unknown product, or 100 rules.'),
    notFoundResponse('No such rule.'),
  ]);

export const listUpsellOffersEndpoint = () =>
  describeEndpoint(
    'Upsell offers',
    `${STAFF} scope mine (default) or all (managers); filter by status or contact.`,
    [okResponse('A page of offers.')]
  );

export const createUpsellOfferEndpoint = () =>
  describeEndpoint(
    'Add an upsell offer by hand',
    `${STAFF} For a contact the caller may see, with the need it answers (25.07).`,
    [
      createdResponse('Created.'),
      badRequestResponse('Unknown product.'),
      notFoundResponse('No such contact.'),
    ]
  );

export const closeUpsellOfferEndpoint = () =>
  describeEndpoint(
    'Close an upsell offer',
    `${STAFF} Its owner or a manager records accepted or declined, with a note.`,
    [
      okResponse('Closed.'),
      notFoundResponse("No such offer, or not the caller's."),
      conflictResponse('Already closed.'),
    ]
  );
