import {
  badRequestResponse,
  conflictResponse,
  createdResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const MANAGERS = 'OWNER and MANAGER, marketing add-on.';
const STAFF = 'Staff, marketing add-on; agents only for contacts they may see.';
const PORTAL =
  'Portal session of an active reseller (25.10); only their own customers show.';

export const listResellersEndpoint = () =>
  describeEndpoint(
    'Resellers',
    `${MANAGERS} Sales agents or country representatives, with region, commission rate and customer count.`,
    [okResponse('The resellers.')]
  );

export const saveResellerEndpoint = () =>
  describeEndpoint('Save a reseller', `${MANAGERS}`, [
    okResponse('Saved.'),
    createdResponse('Created.'),
    notFoundResponse('No such reseller or contact.'),
    conflictResponse('The contact is already a reseller.'),
  ]);

export const resellerCustomersEndpoint = () =>
  describeEndpoint(
    "A reseller's customers",
    `${MANAGERS} With what each paid in all.`,
    [okResponse('The customers.'), notFoundResponse('No such reseller.')]
  );

export const assignCustomerEndpoint = () =>
  describeEndpoint(
    'Give a customer to a reseller',
    `${MANAGERS} Moves the customer from another reseller. A lead referred by an active reseller is given to them by itself.`,
    [
      createdResponse('The customers after the change.'),
      badRequestResponse('The reseller themself, or 500 customers.'),
      notFoundResponse('No such reseller or contact.'),
    ]
  );

export const releaseCustomerEndpoint = () =>
  describeEndpoint('Take a customer from their reseller', `${MANAGERS}`, [
    okResponse('Released.'),
    notFoundResponse('The customer has no reseller.'),
  ]);

export const resellerSummaryEndpoint = () =>
  describeEndpoint(
    'Reseller sales and commission',
    `${MANAGERS} Money their customers paid in the range and the commission on it.`,
    [okResponse('The summary.'), badRequestResponse('Bad range.')]
  );

export const resellerInvoicesEndpoint = () =>
  describeEndpoint(
    "Invoices of a reseller's customers",
    `${MANAGERS} Issued invoices, newest first.`,
    [okResponse('A page of invoices.')]
  );

export const contactResellerEndpoint = () =>
  describeEndpoint(
    'Reseller of a contact',
    `${STAFF} Whether the contact is a reseller, and which reseller serves them.`,
    [okResponse('The link.'), notFoundResponse('No such contact.')]
  );

export const portalResellerSummaryEndpoint = () =>
  describeEndpoint('My sales and commission', PORTAL, [
    okResponse('The summary.'),
    badRequestResponse('Bad range.'),
    forbiddenResponse('Not an active reseller.'),
  ]);

export const portalResellerCustomersEndpoint = () =>
  describeEndpoint('My customers', PORTAL, [
    okResponse('The customers.'),
    forbiddenResponse('Not an active reseller.'),
  ]);

export const portalResellerInvoicesEndpoint = () =>
  describeEndpoint("My customers' invoices", PORTAL, [
    okResponse('A page of invoices.'),
    forbiddenResponse('Not an active reseller.'),
  ]);

export const portalResellerStatusEndpoint = () =>
  describeEndpoint(
    'Am I a reseller',
    'Portal session. True for an active reseller of a business with the marketing add-on; the portal home shows the reseller page only then.',
    [okResponse('The status.')]
  );
