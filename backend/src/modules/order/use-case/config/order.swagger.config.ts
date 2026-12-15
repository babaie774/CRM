import {
  badRequestResponse,
  conflictResponse,
  createdResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const SCOPE = 'Tenant users; AGENT sees only own orders.';

export const listOrdersEndpoint = () =>
  describeEndpoint('Orders', `${SCOPE} Newest number first (09.08).`, [
    okResponse('A page of orders.'),
  ]);

export const getOrderEndpoint = () =>
  describeEndpoint('Get an order', `${SCOPE} With its lines.`, [
    okResponse('The order.'),
    notFoundResponse(),
  ]);

export const saveOrderEndpoint = () =>
  describeEndpoint(
    'Create or edit an order',
    `${SCOPE} Lines take name and price from the product when not given; totals are before tax. Only drafts can be edited.`,
    [
      createdResponse('The order.'),
      badRequestResponse('No lines, not a draft, or service owner invalid.'),
    ]
  );

export const orderStatusEndpoint = () =>
  describeEndpoint(
    'Move an order',
    `${SCOPE} draft -> confirmed -> fulfilled; cancel (with a reason) before fulfilment. On confirm the service owner is notified (09.10).`,
    [okResponse('The order.'), badRequestResponse('Move not allowed.')]
  );

export const orderInvoiceEndpoint = () =>
  describeEndpoint(
    'Make the invoice of an order',
    `${SCOPE} A draft invoice with the order's lines; tax comes from the products (09.09). Once per order, after confirmation.`,
    [
      okResponse('The order with invoiceId.'),
      badRequestResponse('Not confirmed yet.'),
      conflictResponse('Already invoiced.'),
    ]
  );

export const activeServicesEndpoint = () =>
  describeEndpoint(
    'Active services of a contact',
    `${SCOPE} Lines of fulfilled orders, newest first (09.10).`,
    [okResponse('The services.')]
  );
