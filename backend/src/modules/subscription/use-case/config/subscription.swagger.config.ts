import { ApiEndpointDescriptor } from '@modules/base/swagger/domain/interface';

import { HttpStatus } from '@nestjs/common';

const STAFF = 'Platform staff (ADMIN, SUPPORT).';
const ADMIN = 'Platform ADMIN only.';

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
const BAD = (description: string) => ({
  status: HttpStatus.BAD_REQUEST,
  description,
});
const NOT_FOUND = { status: HttpStatus.NOT_FOUND, description: 'Not found.' };
const CONFLICT = (description: string) => ({
  status: HttpStatus.CONFLICT,
  description,
});

export const listPlansEndpoint = (): ApiEndpointDescriptor =>
  describe('List plans', `${STAFF} Every plan, hidden ones too (29.01).`, [
    OK('Plans by price.'),
  ]);

export const savePlanEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Create or change a plan',
    `${ADMIN} Packages, user, storage and SMS limits, monthly and yearly price in rials, trial days. A change reaches customers on their next payment or a staff plan change.`,
    [OK('The plan.'), CONFLICT('Code taken.'), NOT_FOUND]
  );

export const listCustomersEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'List customers',
    `${STAFF} Every tenant with plan, status, usage this Jalali month, last login and churn risk (29.05). High risk first.`,
    [OK('A page of customers.')]
  );

export const customerDetailEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Customer file',
    `${STAFF} Subscription, usage, last 20 invoices and the start checklist (29.04).`,
    [OK('The customer.'), NOT_FOUND]
  );

export const createCustomerEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Set up a new customer',
    `${STAFF} Creates the tenant with the plan limits, its OWNER, and starts the trial (29.02, 29.04).`,
    [CREATED('The customer file.'), CONFLICT('Slug or phone taken.'), NOT_FOUND]
  );

export const updateCustomerSubscriptionEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Change a subscription by hand',
    `${STAFF} Plan (limits apply now, no invoice), period, end date, grace days, auto renew, or suspend / reactivate / cancel.`,
    [OK('The customer file.'), NOT_FOUND]
  );

export const issueCustomerInvoiceEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Issue a subscription invoice',
    `${STAFF} Replaces an open invoice of another plan or period. The pay link is /pay/{payToken}.`,
    [CREATED('The invoice.'), BAD('Free plan.'), NOT_FOUND]
  );

export const settleInvoiceEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Record a payment by hand',
    `${STAFF} For a card transfer or a deal; activates the plan like an online payment.`,
    [OK('The paid invoice.'), BAD('Not open.'), NOT_FOUND]
  );

export const voidInvoiceEndpoint = (): ApiEndpointDescriptor =>
  describe('Void an invoice', `${STAFF} Only open invoices.`, [
    OK('The void invoice.'),
    BAD('Not open.'),
    NOT_FOUND,
  ]);

export const tenantSubscriptionEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'My subscription',
    'OWNER and MANAGER. Plan, status, usage against the limits, invoices, plans on sale and the start checklist.',
    [OK('The overview.')]
  );

export const tenantInvoiceEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Buy or renew a plan',
    'OWNER. Issues an invoice for the plan and period; pay it at /pay/{payToken}.',
    [CREATED('The invoice.'), BAD('Free plan.'), NOT_FOUND]
  );

export const tenantAutoRenewEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Turn auto renew on or off',
    'OWNER. With it on, the renewal invoice is issued and sent by SMS a week before the end.',
    [OK('The subscription.'), NOT_FOUND]
  );

export const publicInvoiceEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Invoice behind a pay link',
    'No login: the token is the secret. Works while the tenant is suspended.',
    [OK('The invoice.'), NOT_FOUND]
  );

export const startPaymentEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Start online payment',
    'No login. Returns the gateway page to send the payer to; the gateway returns to /pay/{token}/result.',
    [
      CREATED('Where to go.'),
      BAD('Not open, gateway not set up or not reachable.'),
      NOT_FOUND,
    ]
  );

export const verifyPaymentEndpoint = (): ApiEndpointDescriptor =>
  describe(
    'Check a payment',
    'No login. Send the Authority and Status the gateway put on the return address; the server verifies with the gateway before activating.',
    [OK('The invoice after the check.'), NOT_FOUND]
  );
