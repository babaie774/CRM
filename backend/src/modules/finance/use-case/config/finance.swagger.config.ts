import {
  badRequestResponse,
  createdResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const OWNER = 'OWNER only.';
const MANAGERS = 'OWNER and MANAGER.';
const PUBLIC = 'No login: the token in the link is the key.';

export const getFinanceSettingsEndpoint = () =>
  describeEndpoint(
    'Finance settings',
    `${MANAGERS} Seller details for official invoices (18.15), the business's own Zarinpal merchant (18.16) and the tax system bridge (18.18). The bridge token is never returned.`,
    [okResponse('The settings; empty fields are null.')]
  );

export const saveFinanceSettingsEndpoint = () =>
  describeEndpoint(
    'Save finance settings',
    `${OWNER} Fields left out stay; an empty string clears one. taxMemoryId is 6 letters or digits, taxServiceId 13 digits, taxBridgeUrl a public https URL.`,
    [okResponse('The settings.'), badRequestResponse('A tax field is invalid.')]
  );

export const listPayLinksEndpoint = () =>
  describeEndpoint('Pay links of an invoice', MANAGERS, [
    okResponse('Newest first.'),
  ]);

export const createPayLinkEndpoint = () =>
  describeEndpoint(
    'Create a pay link',
    `${MANAGERS} For the invoice balance, or for one installment's remaining amount (18.16). With isSendSms the link goes by SMS to phone or the payer's first phone. The link is open 14 days; a paid link records an online receipt on the invoice.`,
    [
      createdResponse('The link with its public URL.'),
      badRequestResponse(
        'Online payment off, invoice not payable or no phone.'
      ),
      notFoundResponse('Invoice or installment not found.'),
    ]
  );

export const cancelPayLinkEndpoint = () =>
  describeEndpoint('Cancel a pay link', MANAGERS, [
    okResponse('The cancelled link.'),
    badRequestResponse('The link is not open.'),
  ]);

export const publicPayLinkEndpoint = () =>
  describeEndpoint('Pay link details', PUBLIC, [
    okResponse('Business name, invoice number, amount and state.'),
    notFoundResponse('No such link.'),
  ]);

export const startPayEndpoint = () =>
  describeEndpoint(
    'Start online payment',
    `${PUBLIC} Returns the gateway URL; the gateway sends the payer back to /p/{token}/result.`,
    [createdResponse('The gateway URL.'), badRequestResponse('Not open.')]
  );

export const verifyPayEndpoint = () =>
  describeEndpoint(
    'Verify online payment',
    `${PUBLIC} Send Authority and Status from the return URL. Safe to call twice: a paid link is recorded once.`,
    [okResponse('The link state after the check.')]
  );

export const listContractsEndpoint = () =>
  describeEndpoint('Recurring contracts', `${MANAGERS} (18.17)`, [
    okResponse('A page of contracts.'),
  ]);

export const getContractEndpoint = () =>
  describeEndpoint('One contract', MANAGERS, [
    okResponse('The contract.'),
    notFoundResponse('Not found.'),
  ]);

export const saveContractEndpoint = () =>
  describeEndpoint(
    'Save a contract',
    `${MANAGERS} Monthly, quarterly or yearly. Each period is invoiced on its first day by the daily job, in Jalali months. isAutoIssue issues the invoice; otherwise a draft waits. isSendPayLink SMSes a pay link with each issued invoice. serviceContactId is who receives the service when someone else pays (18.13).`,
    [
      createdResponse('The contract.'),
      badRequestResponse(
        'Dates or contacts are wrong, or the contract is closed.'
      ),
    ]
  );

export const contractStatusEndpoint = () =>
  describeEndpoint(
    'Pause, resume or cancel',
    `${MANAGERS} A resumed contract starts again from today and does not bill the paused days.`,
    [okResponse('The contract.'), badRequestResponse('Closed contract.')]
  );

export const invoiceContractEndpoint = () =>
  describeEndpoint('Invoice the next period now', MANAGERS, [
    createdResponse('The invoice and the contract.'),
  ]);

export const listTaxEndpoint = () =>
  describeEndpoint('Tax system submissions', `${MANAGERS} (18.18)`, [
    okResponse('A page of submissions.'),
  ]);

export const invoiceTaxEndpoint = () =>
  describeEndpoint('Submissions of an invoice', MANAGERS, [
    okResponse('Newest first.'),
  ]);

export const sendTaxEndpoint = () =>
  describeEndpoint(
    'Send an invoice to the tax system',
    `${MANAGERS} Builds the tax id and the invoice (header, lines, settlement) and posts it to the bridge, which signs and sends it. A bridge failure is kept as a failed submission and can be sent again.`,
    [
      createdResponse('The submission.'),
      badRequestResponse(
        'Tax settings incomplete, invoice not issued, or already sent.'
      ),
    ]
  );

export const cancelTaxEndpoint = () =>
  describeEndpoint(
    'Send a cancellation',
    `${MANAGERS} For an invoice the tax system accepted and the CRM cancelled.`,
    [
      createdResponse('The cancellation submission.'),
      badRequestResponse('Not allowed.'),
    ]
  );

export const checkTaxEndpoint = () =>
  describeEndpoint(
    'Ask for the result now',
    `${MANAGERS} The worker also asks every 30 minutes.`,
    [okResponse('The submission.'), notFoundResponse('Not found.')]
  );
