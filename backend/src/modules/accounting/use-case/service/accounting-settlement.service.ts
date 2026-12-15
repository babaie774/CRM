import {
  AUTOMATION_QUEUE_PORT,
  AutomationQueuePort,
} from '@modules/automation/use-case/port';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  INVOICE_LEDGER_PORT,
  InvoiceLedgerPort,
} from '@modules/invoice/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  ACCOUNTING_CSV_MAX_ROWS,
  ACCOUNTING_ERROR_MAX_LENGTH,
  ACCOUNTING_MESSAGES,
  ACCOUNTING_PULL_HANDLER,
  INVOICE_REFERENCE_PREFIX,
} from '../../domain/constant';
import { AccountingConnection, AccountingSyncItem } from '../../domain/entity';
import {
  AccountingDirection,
  AccountingDocumentType,
  AccountingOwner,
  AccountingProvider,
  AccountingSyncStatus,
} from '../../domain/enum';
import {
  ACCOUNTING_SYNC_ITEM_REPOSITORY_TOKEN,
  AccountingSyncItemRepositoryPort,
  ExternalSettlement,
} from '../../domain/interface';
import { parseSettlementsCsv, toRials } from '../../domain/util';
import {
  AccountingImportResultResponseDto,
  AccountingSyncItemResponseDto,
} from '../dto';

import { AccountingConnectionService } from './accounting-connection.service';

type ApplyOutcome = AccountingSyncStatus | 'duplicate';

const MATCHABLE = [AccountingSyncStatus.UNMATCHED, AccountingSyncStatus.FAILED];

/**
 * Payments the accounting software recorded become CRM receipts on the
 * right invoice (26.04): pulled over the API or uploaded as CSV (26.09).
 * Each settlement reference is applied once (26.07); one without a known
 * invoice waits for a manual match.
 */
@Injectable()
export class AccountingSettlementService {
  constructor(
    @Inject(ACCOUNTING_SYNC_ITEM_REPOSITORY_TOKEN)
    private readonly items: AccountingSyncItemRepositoryPort,
    @Inject(INVOICE_LEDGER_PORT) private readonly ledger: InvoiceLedgerPort,
    private readonly connections: AccountingConnectionService,
    @Inject(AUTOMATION_QUEUE_PORT) private readonly queue: AutomationQueuePort
  ) {}

  /** A pull now, besides the one every 15 minutes. */
  async queuePull(): Promise<void> {
    const connection = await this.connections.getActive();
    if (!this.canPull(connection)) {
      throw AppException.badRequest(ACCOUNTING_MESSAGES.PULL_NOT_AVAILABLE);
    }
    await this.queue.enqueue({
      handler: ACCOUNTING_PULL_HANDLER,
      trigger: 'manual.pull',
    });
  }

  /** Worker: pulls new settlements of an API connection. */
  async pull(): Promise<Record<string, unknown>> {
    const connection = await this.connections.findActive();
    if (!connection || !this.canPull(connection))
      return { outcome: 'not_pullable' };
    const startedAt = new Date();
    const rows = await this.connections
      .connector(connection.provider)
      .pullSettlements(
        await this.connections.endpoint(),
        connection.settlementsPulledAt
      );
    const result = await this.applyAll(connection, rows, 0);
    await this.connections.markPulled(startedAt);
    return { ...result };
  }

  canPull(connection: AccountingConnection): boolean {
    return (
      connection.provider === AccountingProvider.HTTP_JSON &&
      connection.ownership.payment === AccountingOwner.ACCOUNTING
    );
  }

  async importCsv(csv: string): Promise<AccountingImportResultResponseDto> {
    const connection = await this.connections.getActive();
    const parsed = parseSettlementsCsv(csv);
    if (!parsed || parsed.rows.length > ACCOUNTING_CSV_MAX_ROWS) {
      throw AppException.badRequest(ACCOUNTING_MESSAGES.CSV_INVALID);
    }
    return this.applyAll(connection, parsed.rows, parsed.invalid);
  }

  /** Links an unmatched (or failed) settlement to an invoice and records it. */
  async match(
    itemId: string,
    invoiceId: string
  ): Promise<AccountingSyncItemResponseDto> {
    const connection = await this.connections.getActive();
    const item = await this.items.findById(itemId);
    if (!item || item.documentType !== AccountingDocumentType.SETTLEMENT) {
      throw AppException.notFound(ACCOUNTING_MESSAGES.ITEM_NOT_FOUND);
    }
    if (!MATCHABLE.includes(item.status)) {
      throw AppException.badRequest(ACCOUNTING_MESSAGES.WRONG_STATUS);
    }
    if (!(await this.ledger.findInvoice(invoiceId))) {
      throw AppException.notFound(ACCOUNTING_MESSAGES.INVOICE_NOT_FOUND);
    }
    const saved = await this.record(connection, { ...item, invoiceId });
    return AccountingSyncItemResponseDto.fromEntity(saved);
  }

  private async applyAll(
    connection: AccountingConnection,
    rows: ExternalSettlement[],
    invalid: number
  ): Promise<AccountingImportResultResponseDto> {
    const result = {
      applied: 0,
      unmatched: 0,
      failed: 0,
      duplicates: 0,
      invalid,
    };
    for (const row of rows) {
      const outcome: ApplyOutcome = await this.apply(connection, row);
      if (outcome === 'duplicate') result.duplicates += 1;
      else if (outcome === AccountingSyncStatus.APPLIED) result.applied += 1;
      else if (outcome === AccountingSyncStatus.UNMATCHED)
        result.unmatched += 1;
      else result.failed += 1;
    }
    return result;
  }

  private async apply(
    connection: AccountingConnection,
    row: ExternalSettlement
  ): Promise<ApplyOutcome> {
    const key = `settlement:${row.reference}`;
    if (await this.items.findByKey(key)) return 'duplicate';
    const invoiceId = await this.findInvoiceId(row);
    const item = await this.items.save({
      direction: AccountingDirection.INBOUND,
      documentType: AccountingDocumentType.SETTLEMENT,
      idempotencyKey: key,
      externalRef: row.reference,
      invoiceId,
      payload: { ...row, paidAt: row.paidAt.toISOString() },
      status: invoiceId
        ? AccountingSyncStatus.PENDING
        : AccountingSyncStatus.UNMATCHED,
    });
    if (!invoiceId) return AccountingSyncStatus.UNMATCHED;
    return (await this.record(connection, item)).status;
  }

  private async findInvoiceId(row: {
    invoiceRef: string | null;
    invoiceNumber: number | null;
  }): Promise<string | null> {
    if (row.invoiceRef) {
      const sent = await this.items.findByExternalRef(
        AccountingDocumentType.INVOICE,
        row.invoiceRef
      );
      if (sent?.invoiceId) return sent.invoiceId;
    }
    if (row.invoiceNumber === null) return null;
    return (
      (await this.ledger.findInvoiceByNumber(row.invoiceNumber))?.id ?? null
    );
  }

  private async record(
    connection: AccountingConnection,
    item: AccountingSyncItem
  ): Promise<AccountingSyncItem> {
    const amount = Number(item.payload.amount);
    const paidAt = new Date(String(item.payload.paidAt));
    try {
      const paymentId = await this.ledger.recordSettlement({
        invoiceId: item.invoiceId as string,
        amount: toRials(amount, connection.currency),
        paidAt,
        reference: `${INVOICE_REFERENCE_PREFIX}${item.externalRef ?? ''}`,
      });
      return this.items.save({
        ...item,
        status: AccountingSyncStatus.APPLIED,
        recordId: paymentId,
        attempts: item.attempts + 1,
        processedAt: new Date(),
        error: null,
      });
    } catch (error) {
      return this.items.save({
        ...item,
        status: AccountingSyncStatus.FAILED,
        attempts: item.attempts + 1,
        error: (error instanceof Error ? error.message : String(error)).slice(
          0,
          ACCOUNTING_ERROR_MAX_LENGTH
        ),
      });
    }
  }
}
