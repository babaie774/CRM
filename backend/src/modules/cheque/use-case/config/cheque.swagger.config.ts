import {
  badRequestResponse,
  conflictResponse,
  createdResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const MANAGERS = 'OWNER and MANAGER (18.19).';

export const listChequesEndpoint = () =>
  describeEndpoint(
    'Cheques',
    `${MANAGERS} Received and paid cheques, earliest due date first. Filter by direction, status, contact, due range, or search a Sayad or serial number prefix, the party or the bank.`,
    [okResponse('A page of cheques.')]
  );

export const chequeSummaryEndpoint = () =>
  describeEndpoint(
    'Cheque summary',
    `${MANAGERS} Per direction: open (pending or deposited), overdue, due within dueSoonDays, and bounced — count and rials.`,
    [okResponse('The summary.')]
  );

export const chequeDetailEndpoint = () =>
  describeEndpoint('Cheque', `${MANAGERS} With its status history.`, [
    okResponse('The cheque.'),
    notFoundResponse('No such cheque.'),
  ]);

export const saveChequeEndpoint = () =>
  describeEndpoint(
    'Save a cheque',
    `${MANAGERS} The Sayad number has 16 digits and is unique in the business. A new cheque starts as pending; a cleared, returned or cancelled one is not edited. A changed due date sends a new reminder.`,
    [
      okResponse('Saved.'),
      createdResponse('Created.'),
      badRequestResponse('Bad Sayad number, dates, or a closed cheque.'),
      notFoundResponse('No such cheque, contact or invoice.'),
      conflictResponse('Another cheque has this Sayad number.'),
    ]
  );

export const chequeStatusEndpoint = () =>
  describeEndpoint(
    'Change a cheque status',
    `${MANAGERS} Received: pending → deposited, cleared, spent (with spentTo), returned or bounced; deposited → cleared or bounced. Paid: pending → cleared, bounced or cancelled. The response lists the moves allowed next.`,
    [okResponse('Changed.'), badRequestResponse('Not allowed from here.')]
  );

export const deleteChequeEndpoint = () =>
  describeEndpoint('Delete a cheque', `${MANAGERS} Goes to the trash.`, [
    okResponse('Deleted.'),
    notFoundResponse('No such cheque.'),
  ]);
