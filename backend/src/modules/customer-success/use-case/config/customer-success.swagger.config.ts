import {
  badRequestResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const STAFF = 'Platform staff (ADMIN, SUPPORT).';

export const customerUsageEndpoint = () =>
  describeEndpoint(
    'Customer usage and health',
    `${STAFF} Weekly active users for 8 weeks, sections used in 30 days and unused ones, getting-started progress, a 0–100 health score and the success owner (29.05).`,
    [okResponse('The usage.'), notFoundResponse('No such customer.')]
  );

export const successOwnerEndpoint = () =>
  describeEndpoint(
    'Set the success owner',
    `${STAFF} The staff member who gets this customer's follow-ups; null removes it.`,
    [
      okResponse('Saved.'),
      badRequestResponse('Not a platform staff user.'),
      notFoundResponse('No such customer.'),
    ]
  );

export const followUpsEndpoint = () =>
  describeEndpoint(
    'Customer follow-ups',
    `${STAFF} Customers whose weekly users fell by half or who stopped using the panel for two weeks; made by a daily check.`,
    [okResponse('The page.')]
  );

export const followUpDoneEndpoint = () =>
  describeEndpoint('Close a follow-up', `${STAFF} Marks it done.`, [
    okResponse('The follow-up.'),
    notFoundResponse('No such follow-up.'),
  ]);

export const staffEndpoint = () =>
  describeEndpoint('Vendor staff', `${STAFF} Active platform staff users.`, [
    okResponse('The staff.'),
  ]);
