import {
  AUTOMATION_QUEUE_PORT,
  AutomationQueuePort,
} from '@modules/automation/use-case/port';
import { toCsv } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import {
  INVOICE_LEDGER_PORT,
  InvoiceLedgerPort,
} from '@modules/invoice/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  ACCOUNTING_CSV_MAX_ROWS,
  ACCOUNTING_MESSAGES,
  ACCOUNTING_PUSH_HANDLER,
} from '../../domain/constant';
import { AccountingSyncItem } from '../../domain/entity';
import {
  AccountingDirection,
  AccountingDocumentType,
  AccountingProvider,
  AccountingSyncStatus,
} from '../../domain/enum';
import {
  ACCOUNTING_SYNC_ITEM_REPOSITORY_TOKEN,
  AccountingDocument,
  AccountingSyncItemRepositoryPort,
  ExternalBalance,
} from '../../domain/interface';
import { fromRials, parseBalancesCsv } from '../../domain/util';
import {
  AccountingSummaryResponseDto,
  AccountingSyncItemQueryRequestDto,
  AccountingSyncItemResponseDto,
  ReconcileResponseDto,
  ReconcileRowResponseDto,
} from '../dto';

import { AccountingConnectionService } from './accounting-connection.service';

const EXPORT_HEADER = [
  'document_type',
  'idempotency_key',
  'crm_number',
  'reference',
  'issue_date',
  'due_date',
  'currency',
  'counterparty_code',
  'counterparty_name',
  'counterparty_phone',
  'revenue_account',
  'cost_center',
  'line_description',
  'product_code',
  'unit',
  'quantity',
  'unit_price',
  'discount',
  'tax_code',
  'tax_amount',
  'line_total',
  'document_total',
  'rounding_difference',
  'note',
];

const CANCELLED = 'cancelled';
const LINE_COLUMNS = 9;

const exportRows = (
  document: AccountingDocument
): (string | number | null)[][] => {
  const head = [
    document.type,
    document.idempotencyKey,
    document.crmNumber,
    document.reference,
    document.issueDate,
    document.dueDate,
    document.currency,
    document.counterparty.code,
    document.counterparty.name,
    document.counterparty.phone,
    document.revenueAccount,
    document.costCenter,
  ];
  const tail = [document.total, document.roundingDifference, document.note];
  return (document.lines.length ? document.lines : [null]).map(line => [
    ...head,
    ...lineCells(line),
    ...tail,
  ]);
};

const EMPTY_LINE = Array<null>(LINE_COLUMNS).fill(null);

const lineCells = (
  line: AccountingDocument['lines'][number] | null
): (string | number | null)[] =>
  line
    ? [
        line.description,
        line.productCode,
        line.unit,
        line.quantity,
        line.unitPrice,
        line.discount,
        line.taxCode,
        line.taxAmount,
        line.total,
      ]
    : EMPTY_LINE;

/** The sync log, retries, the CSV export and the balance check (26.06, 26.08, 26.09). */
@Injectable()
export class AccountingReportService {
  constructor(
    @Inject(ACCOUNTING_SYNC_ITEM_REPOSITORY_TOKEN)
    private readonly items: AccountingSyncItemRepositoryPort,
    @Inject(INVOICE_LEDGER_PORT) private readonly ledger: InvoiceLedgerPort,
    private readonly connections: AccountingConnectionService,
    @Inject(AUTOMATION_QUEUE_PORT) private readonly queue: AutomationQueuePort
  ) {}

  async findPage(
    query: AccountingSyncItemQueryRequestDto
  ): Promise<Page<AccountingSyncItemResponseDto>> {
    const page = await this.items.findPage(query, query.toPageRequest());
    return {
      ...page,
      items: page.items.map(item =>
        AccountingSyncItemResponseDto.fromEntity(item)
      ),
    };
  }

  async summary(): Promise<AccountingSummaryResponseDto> {
    return { counts: await this.items.countByStatus() };
  }

  /** A failed outgoing document goes back to the queue. */
  async retry(id: string): Promise<AccountingSyncItemResponseDto> {
    const item = await this.getItem(id);
    if (
      item.direction !== AccountingDirection.OUTBOUND ||
      item.status !== AccountingSyncStatus.FAILED ||
      !item.recordId
    ) {
      throw AppException.badRequest(ACCOUNTING_MESSAGES.WRONG_STATUS);
    }
    const recordType =
      item.documentType === AccountingDocumentType.RECEIPT
        ? 'payment'
        : 'invoice';
    await this.queue.enqueue({
      handler: ACCOUNTING_PUSH_HANDLER,
      trigger: 'manual.retry',
      recordType,
      recordId: item.recordId,
      payload: { recordType, recordId: item.recordId },
    });
    return AccountingSyncItemResponseDto.fromEntity(item);
  }

  /** Documents waiting for a file connection, as CSV; they are then marked exported. */
  async exportCsv(): Promise<string> {
    await this.connections.getActive();
    const waiting = await this.items.findByStatus(
      AccountingSyncStatus.AWAITING_EXPORT,
      ACCOUNTING_CSV_MAX_ROWS
    );
    const rows = waiting.flatMap(item =>
      exportRows(item.payload as unknown as AccountingDocument)
    );
    await this.items.markMany(
      waiting.map(item => item.id),
      { status: AccountingSyncStatus.EXPORTED, processedAt: new Date() }
    );
    return toCsv(EXPORT_HEADER, rows);
  }

  /**
   * Compares the open balance of every sent invoice with the accounting
   * software's, from its API or an uploaded CSV, and lists the differences.
   */
  async reconcile(csv?: string): Promise<ReconcileResponseDto> {
    const connection = await this.connections.getActive();
    const external = await this.externalBalances(connection.provider, csv);
    const sent = await this.items.findSentInvoices();
    const invoices = await this.ledger.findInvoices(
      sent.map(item => item.invoiceId as string)
    );
    const byRef = new Map(
      external.filter(row => row.invoiceRef).map(row => [row.invoiceRef, row])
    );
    const byNumber = new Map(
      external
        .filter(row => row.invoiceNumber !== null)
        .map(row => [row.invoiceNumber, row])
    );
    const refs = new Map(sent.map(item => [item.invoiceId, item.externalRef]));
    const mismatches: ReconcileRowResponseDto[] = [];
    const seen = new Set<ExternalBalance>();
    for (const invoice of invoices) {
      const externalRef = refs.get(invoice.id) ?? null;
      const match =
        (externalRef ? byRef.get(externalRef) : undefined) ??
        byNumber.get(invoice.number);
      if (match) seen.add(match);
      const open =
        invoice.status === CANCELLED ? 0 : invoice.total - invoice.paidTotal;
      const crmBalance = fromRials(
        open,
        connection.currency,
        connection.rounding
      );
      const accountingBalance = match?.balance ?? null;
      const difference = crmBalance - (accountingBalance ?? 0);
      if (accountingBalance === null || difference !== 0) {
        mismatches.push({
          invoiceId: invoice.id,
          invoiceNumber: invoice.number,
          externalRef,
          crmBalance,
          accountingBalance,
          difference,
        });
      }
    }
    for (const row of external.filter(item => !seen.has(item))) {
      mismatches.push({
        invoiceId: null,
        invoiceNumber: row.invoiceNumber,
        externalRef: row.invoiceRef,
        crmBalance: null,
        accountingBalance: row.balance,
        difference: -row.balance,
      });
    }
    await this.connections.markReconciled(new Date());
    return {
      checked: invoices.length,
      matched: invoices.length - mismatches.filter(row => row.invoiceId).length,
      mismatches,
    };
  }

  private async externalBalances(
    provider: AccountingProvider,
    csv: string | undefined
  ): Promise<ExternalBalance[]> {
    if (csv) {
      const parsed = parseBalancesCsv(csv);
      if (!parsed || parsed.rows.length > ACCOUNTING_CSV_MAX_ROWS) {
        throw AppException.badRequest(ACCOUNTING_MESSAGES.CSV_INVALID);
      }
      return parsed.rows;
    }
    if (provider !== AccountingProvider.HTTP_JSON) {
      throw AppException.badRequest(ACCOUNTING_MESSAGES.CSV_INVALID);
    }
    return this.connections
      .connector(provider)
      .pullBalances(await this.connections.endpoint());
  }

  private async getItem(id: string): Promise<AccountingSyncItem> {
    const item = await this.items.findById(id);
    if (!item) throw AppException.notFound(ACCOUNTING_MESSAGES.ITEM_NOT_FOUND);
    return item;
  }
}
