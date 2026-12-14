import {
  badRequestResponse,
  createdResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const OWNER = 'OWNER only.';
const MANAGERS = 'OWNER and MANAGER.';

export const getAccountingConnectionEndpoint = () =>
  describeEndpoint(
    'Accounting connection',
    `${MANAGERS} null when none is set up. The API token is never returned.`,
    [okResponse('The connection or null.')]
  );

export const saveAccountingConnectionEndpoint = () =>
  describeEndpoint(
    'Set up the accounting connection',
    `${OWNER} http_json speaks the JSON contract (POST /documents, GET /settlements, GET /balances) to a public https URL; file works with CSV export and upload (26.01, 26.09). ownership says which system is the master of counterparties, products and payments (26.05). currency and rounding apply to every amount sent (26.10).`,
    [
      okResponse('The connection.'),
      badRequestResponse('URL missing or not allowed.'),
    ]
  );

export const listAccountingMappingsEndpoint = () =>
  describeEndpoint('Code mappings', `${MANAGERS} (26.02)`, [
    okResponse('The mappings.'),
  ]);

export const saveAccountingMappingEndpoint = () =>
  describeEndpoint(
    'Save a code mapping',
    `${MANAGERS} One code per kind and local key; saving again replaces it. Keys: a contact id (counterparty), a product id (product), a tax rate such as "10" (tax_code), "default" (revenue_account, cost_center).`,
    [createdResponse('The mapping.')]
  );

export const deleteAccountingMappingEndpoint = () =>
  describeEndpoint('Delete a code mapping', MANAGERS, [
    okResponse('Deleted.'),
    notFoundResponse(),
  ]);

export const listAccountingItemsEndpoint = () =>
  describeEndpoint(
    'Sync log',
    `${MANAGERS} Every document sent or received, with status, cross reference and error, newest first (26.06).`,
    [okResponse('A page of items.')]
  );

export const accountingSummaryEndpoint = () =>
  describeEndpoint('Sync summary', `${MANAGERS} Items per status.`, [
    okResponse('Counts.'),
  ]);

export const retryAccountingItemEndpoint = () =>
  describeEndpoint(
    'Send a failed document again',
    `${MANAGERS} Queues it; the same key is never booked twice (26.07).`,
    [
      okResponse('The item.'),
      badRequestResponse('Not a failed outgoing item.'),
      notFoundResponse(),
    ]
  );

export const matchSettlementEndpoint = () =>
  describeEndpoint(
    'Match a settlement to an invoice',
    `${MANAGERS} For an unmatched or failed settlement; records the receipt.`,
    [
      okResponse('The item.'),
      badRequestResponse('Wrong status.'),
      notFoundResponse(),
    ]
  );

export const exportAccountingEndpoint = () =>
  describeEndpoint(
    'Export waiting documents as CSV',
    `${MANAGERS} File connection: documents waiting for export, one row per line, then marked exported (26.09).`,
    [okResponse('CSV with a BOM.')]
  );

export const importSettlementsEndpoint = () =>
  describeEndpoint(
    'Upload settlements as CSV',
    `${MANAGERS} Columns: reference, amount, paid_at, and invoice_ref or invoice_number. Each reference is applied once; rows without a known invoice wait for a manual match (26.04, 26.09).`,
    [
      okResponse('What happened to the rows.'),
      badRequestResponse('CSV not readable.'),
    ]
  );

export const pullSettlementsEndpoint = () =>
  describeEndpoint(
    'Pull settlements now',
    `${MANAGERS} API connection whose payments the accounting software owns. Also runs every 15 minutes.`,
    [okResponse('Queued.'), badRequestResponse('Not available.')]
  );

export const reconcileEndpoint = () =>
  describeEndpoint(
    'Compare balances',
    `${MANAGERS} Open balance of every sent invoice against the accounting software (its API, or a CSV of balance with invoice_ref or invoice_number), in the connection currency. Lists only differences (26.08).`,
    [
      okResponse('The differences.'),
      badRequestResponse('No balances to compare.'),
    ]
  );
