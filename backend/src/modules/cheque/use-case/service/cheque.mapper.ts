import { Cheque, ChequeEvent } from '../../domain/entity';
import { nextStatuses } from '../../domain/util';
import { ChequeEventResponseDto, ChequeResponseDto } from '../dto';

export const toChequeResponse = (
  row: Cheque,
  contactName: string | null
): ChequeResponseDto => ({
  id: row.id,
  direction: row.direction,
  status: row.status,
  sayadNumber: row.sayadNumber,
  serialNumber: row.serialNumber,
  bankName: row.bankName,
  branchName: row.branchName,
  partyName: row.partyName,
  amount: row.amount,
  issueDate: row.issueDate,
  dueDate: row.dueDate,
  contactId: row.contactId,
  contactName,
  invoiceId: row.invoiceId,
  spentTo: row.spentTo,
  note: row.note,
  nextStatuses: nextStatuses(row.direction, row.status),
  createdAt: row.createdAt,
});

export const toEventResponse = (row: ChequeEvent): ChequeEventResponseDto => ({
  id: row.id,
  fromStatus: row.fromStatus,
  toStatus: row.toStatus,
  note: row.note,
  userId: row.userId,
  at: row.createdAt,
});
