import {
  conflictResponse,
  badRequestResponse,
  createdResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

export const listInvoicesEndpoint = () =>
  describeEndpoint(
    'List quotes and invoices',
    'Tenant users; AGENT sees own documents. Filter by kind, status, contact, number, issue dates or overdue.',
    [okResponse('A page of documents.')]
  );

export const invoiceSummaryEndpoint = () =>
  describeEndpoint(
    'Money summary',
    'Tenant users. Outstanding, overdue, received this month and open quotes, in rials.',
    [okResponse('The summary.')]
  );

export const getInvoiceEndpoint = () =>
  describeEndpoint('Get a document', 'Tenant users.', [
    okResponse('The document.'),
    notFoundResponse(),
  ]);

export const invoiceItemsEndpoint = () =>
  describeEndpoint('Document lines', 'Tenant users.', [
    okResponse('Lines in order.'),
    notFoundResponse(),
  ]);

export const invoicePaymentsEndpoint = () =>
  describeEndpoint('Payments settled on an invoice', 'Tenant users.', [
    okResponse('Allocations with payment details.'),
    notFoundResponse(),
  ]);

export const saveInvoiceEndpoint = () =>
  describeEndpoint(
    'Create or update a draft',
    'Tenant users. Only drafts change; totals are computed on the server.',
    [
      okResponse('The document.'),
      createdResponse('Created.'),
      badRequestResponse('Not a draft or bad lines.'),
      notFoundResponse(),
    ]
  );

export const issueInvoiceEndpoint = () =>
  describeEndpoint(
    'Issue a draft',
    'Tenant users. A quote becomes sent; an invoice becomes issued and final. A document whose discount is over the limit waits for a manager (409).',
    [
      okResponse('The document.'),
      badRequestResponse('Not a draft.'),
      conflictResponse('The discount needs a manager first.'),
    ]
  );

export const approveDiscountEndpoint = () =>
  describeEndpoint(
    'Approve a discount over the limit',
    "OWNER and MANAGER. Lets an expert's document with more discount than the pricing limit be issued (09.04).",
    [okResponse('The document.'), badRequestResponse('Nothing to approve.')]
  );

export const quoteStatusEndpoint = () =>
  describeEndpoint(
    'Record the customer decision on a quote',
    'Tenant users. sent, accepted or rejected.',
    [okResponse('The quote.'), badRequestResponse('Not an open quote.')]
  );

export const convertQuoteEndpoint = () =>
  describeEndpoint(
    'Turn a quote into an invoice draft',
    'Tenant users. Copies the lines; the quote becomes converted.',
    [
      createdResponse('The new invoice draft.'),
      badRequestResponse('Not an open quote.'),
    ]
  );

export const reviseQuoteEndpoint = () =>
  describeEndpoint(
    'New version of a quote',
    'Tenant users. The old version becomes revised.',
    [
      createdResponse('The new version.'),
      badRequestResponse('Not an open quote.'),
    ]
  );

export const cancelInvoiceEndpoint = () =>
  describeEndpoint(
    'Cancel a document',
    'OWNER and MANAGER. Not allowed while payments are settled on it.',
    [
      okResponse('The document.'),
      badRequestResponse('Has payments or wrong status.'),
      forbiddenResponse(),
    ]
  );

export const listInstallmentsEndpoint = () =>
  describeEndpoint('Instalments of an invoice', 'Tenant users.', [
    okResponse('Instalments by due date.'),
    notFoundResponse(),
  ]);

export const planInstallmentsEndpoint = () =>
  describeEndpoint(
    'Set the instalment plan',
    'Tenant users. Replaces the plan; the total is split evenly, the last row takes the remainder.',
    [okResponse('The new plan.'), badRequestResponse('Invoice not issued.')]
  );

export const listPaymentsEndpoint = () =>
  describeEndpoint(
    'List payments',
    'Tenant users; AGENT sees own records. Filter by contact.',
    [okResponse('A page of payments.')]
  );

export const createPaymentEndpoint = () =>
  describeEndpoint(
    'Record a payment',
    'Tenant users. A receipt may settle issued invoices of the same contact.',
    [
      createdResponse('The payment.'),
      badRequestResponse('Allocation too large or wrong invoice.'),
      notFoundResponse(),
    ]
  );

export const deletePaymentEndpoint = () =>
  describeEndpoint(
    'Delete a payment',
    'OWNER and MANAGER. Its allocations come off the invoices.',
    [okResponse('Deleted.'), notFoundResponse(), forbiddenResponse()]
  );

export const statementEndpoint = () =>
  describeEndpoint(
    'Contact statement',
    'Tenant users. Invoices and payments by date with a running balance; positive means the contact owes.',
    [okResponse('Statement rows.'), notFoundResponse()]
  );
