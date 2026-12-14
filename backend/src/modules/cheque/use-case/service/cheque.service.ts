import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { addDaysToDate, todayDateOnly } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  INVOICE_LEDGER_PORT,
  InvoiceLedgerPort,
} from '@modules/invoice/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  CHEQUE_AUDIT_ENTITY,
  CHEQUE_DUE_SOON_DAYS,
  CHEQUE_MESSAGES as M,
  SAYAD_NUMBER_LENGTH,
} from '../../domain/constant';
import { Cheque, ChequeEvent } from '../../domain/entity';
import { ChequeDirection, ChequeStatus } from '../../domain/enum';
import {
  CHEQUE_REPOSITORY_TOKEN,
  CHEQUE_STORE_PORT,
  ChequeRepositoryPort,
  ChequeStorePort,
  ChequeTotals,
} from '../../domain/interface';
import { canMove, isClosed, normalizeSayad } from '../../domain/util';
import {
  ChangeChequeStatusRequestDto,
  ChequeDetailResponseDto,
  ChequeQueryRequestDto,
  ChequeResponseDto,
  ChequeSideSummaryResponseDto,
  ChequeSummaryResponseDto,
  SaveChequeRequestDto,
} from '../dto';

import { toChequeResponse, toEventResponse } from './cheque.mapper';

const HISTORY_MAX = 100;
const SAYAD_PATTERN = new RegExp(`^\\d{${SAYAD_NUMBER_LENGTH}}$`);

/** Received and paid cheques, their status and reminders (18.19). */
@Injectable()
export class ChequeService {
  constructor(
    @Inject(CHEQUE_STORE_PORT) private readonly store: ChequeStorePort,
    @Inject(CHEQUE_REPOSITORY_TOKEN)
    private readonly cheques: ChequeRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(INVOICE_LEDGER_PORT) private readonly invoices: InvoiceLedgerPort,
    private readonly context: RequestContextService,
    private readonly audit: AuditService
  ) {}

  async findPage(
    query: ChequeQueryRequestDto
  ): Promise<Page<ChequeResponseDto>> {
    const search = query.search
      ? normalizeSayad(query.search.trim())
      : undefined;
    const page = await this.cheques.findPage(
      {
        direction: query.direction,
        status: query.status,
        contactId: query.contactId,
        search: search || undefined,
        dueFrom: query.dueFrom,
        dueTo: query.dueTo,
      },
      query.toPageRequest()
    );
    return { ...page, items: await this.describe(page.items) };
  }

  async getDetail(id: string): Promise<ChequeDetailResponseDto> {
    const row = await this.get(id);
    const [response] = await this.describe([row]);
    const events = await this.store
      .of(ChequeEvent)
      .findAll({ chequeId: id }, { createdAt: 'DESC' }, HISTORY_MAX);
    return { ...response, history: events.map(toEventResponse) };
  }

  async summary(): Promise<ChequeSummaryResponseDto> {
    const today = todayDateOnly();
    const totals = await this.cheques.totals(
      today,
      addDaysToDate(today, CHEQUE_DUE_SOON_DAYS)
    );
    return {
      received: sideOf(totals, ChequeDirection.RECEIVED),
      paid: sideOf(totals, ChequeDirection.PAID),
      dueSoonDays: CHEQUE_DUE_SOON_DAYS,
    };
  }

  async save(
    id: string | null,
    input: SaveChequeRequestDto
  ): Promise<ChequeDetailResponseDto> {
    const values = await this.validate(id, input);
    let row: Cheque;
    if (id) {
      row = await this.get(id);
      if (isClosed(row.status)) throw AppException.badRequest(M.LOCKED);
      if (row.direction !== input.direction) {
        throw AppException.badRequest(M.BAD_TRANSITION);
      }
      const before = { ...row };
      // A new due date earns a new reminder.
      if (row.dueDate !== values.dueDate) row.reminderSentAt = null;
      Object.assign(row, values);
      row = await this.store.of(Cheque).save(row);
      await this.audit.recordChanges(CHEQUE_AUDIT_ENTITY, before, row);
    } else {
      row = await this.store.of(Cheque).create({
        ...values,
        direction: input.direction,
        status: ChequeStatus.PENDING,
        createdBy: this.context.getUserId(),
      });
      await this.addEvent(row.id, null, ChequeStatus.PENDING, null);
      await this.audit.recordEvent({
        entityType: CHEQUE_AUDIT_ENTITY,
        entityId: row.id,
        action: AuditAction.CREATE,
      });
    }
    return this.getDetail(row.id);
  }

  async changeStatus(
    id: string,
    input: ChangeChequeStatusRequestDto
  ): Promise<ChequeDetailResponseDto> {
    const row = await this.get(id);
    if (!canMove(row.direction, row.status, input.status)) {
      throw AppException.badRequest(M.BAD_TRANSITION);
    }
    const spentTo = input.spentTo?.trim() || null;
    if (input.status === ChequeStatus.SPENT && !spentTo) {
      throw AppException.badRequest(M.SPENT_TO_REQUIRED);
    }
    const before = { ...row };
    const from = row.status;
    row.status = input.status;
    row.statusChangedAt = new Date();
    if (input.status === ChequeStatus.SPENT) row.spentTo = spentTo;
    await this.store.of(Cheque).save(row);
    await this.addEvent(row.id, from, input.status, input.note?.trim() || null);
    await this.audit.recordChanges(CHEQUE_AUDIT_ENTITY, before, row);
    return this.getDetail(row.id);
  }

  async remove(id: string): Promise<void> {
    await this.get(id);
    await this.store.of(Cheque).softDelete(id);
    await this.audit.recordEvent({
      entityType: CHEQUE_AUDIT_ENTITY,
      entityId: id,
      action: AuditAction.DELETE,
    });
  }

  private async validate(id: string | null, input: SaveChequeRequestDto) {
    const sayadNumber = normalizeSayad(input.sayadNumber);
    if (!SAYAD_PATTERN.test(sayadNumber)) {
      throw AppException.badRequest(M.SAYAD_INVALID);
    }
    const issueDate = input.issueDate ? input.issueDate.slice(0, 10) : null;
    const dueDate = input.dueDate.slice(0, 10);
    if (issueDate && dueDate < issueDate) {
      throw AppException.badRequest(M.DUE_BEFORE_ISSUE);
    }
    const taken = await this.store.of(Cheque).findOne({ sayadNumber });
    if (taken && taken.id !== id) throw AppException.conflict(M.SAYAD_TAKEN);
    await this.checkReferences(input);
    return {
      sayadNumber,
      ...optionalTexts(input),
      bankName: input.bankName.trim(),
      partyName: input.partyName.trim(),
      amount: input.amount,
      issueDate,
      dueDate,
    };
  }

  private async checkReferences(input: SaveChequeRequestDto): Promise<void> {
    if (input.contactId) {
      const names = await this.contacts.findNames([input.contactId]);
      if (!names.has(input.contactId)) {
        throw AppException.notFound(M.CONTACT_NOT_FOUND);
      }
    }
    if (
      input.invoiceId &&
      !(await this.invoices.findInvoice(input.invoiceId))
    ) {
      throw AppException.notFound();
    }
  }

  private async get(id: string): Promise<Cheque> {
    const row = await this.store.of(Cheque).findById(id);
    if (!row) throw AppException.notFound(M.NOT_FOUND);
    return row;
  }

  private async addEvent(
    chequeId: string,
    fromStatus: ChequeStatus | null,
    toStatus: ChequeStatus,
    note: string | null
  ): Promise<void> {
    await this.store.of(ChequeEvent).create({
      chequeId,
      fromStatus,
      toStatus,
      note,
      userId: this.context.getUserId(),
    });
  }

  private async describe(rows: Cheque[]): Promise<ChequeResponseDto[]> {
    const ids = [
      ...new Set(
        rows.map(row => row.contactId).filter((id): id is string => !!id)
      ),
    ];
    const names = ids.length
      ? await this.contacts.findNames(ids)
      : new Map<string, string>();
    return rows.map(row =>
      toChequeResponse(
        row,
        row.contactId ? (names.get(row.contactId) ?? null) : null
      )
    );
  }
}

const optionalTexts = (input: SaveChequeRequestDto) => ({
  serialNumber: input.serialNumber?.trim() || null,
  branchName: input.branchName?.trim() || null,
  contactId: input.contactId ?? null,
  invoiceId: input.invoiceId ?? null,
  note: input.note?.trim() || null,
});

const EMPTY = { count: 0, amount: 0 };

function sideOf(
  totals: ChequeTotals[],
  direction: ChequeDirection
): ChequeSideSummaryResponseDto {
  const pick = (bucket: ChequeTotals['bucket']) => {
    const row = totals.find(
      item => item.direction === direction && item.bucket === bucket
    );
    return row ? { count: row.count, amount: row.amount } : EMPTY;
  };
  return {
    open: pick('open'),
    overdue: pick('overdue'),
    dueSoon: pick('due_soon'),
    bounced: pick('bounced'),
  };
}
