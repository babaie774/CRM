import { toCsv } from '@modules/base/core/domain/util';

import { Inject, Injectable } from '@nestjs/common';

import { ACCOUNTING_CSV_MAX_ROWS, CSV_BOM } from '../../domain/constant';
import {
  AccountingLedgerKey,
  AccountingMappingKind,
  AccountingPreset,
  AccountingSyncStatus,
} from '../../domain/enum';
import {
  ACCOUNTING_SYNC_ITEM_REPOSITORY_TOKEN,
  AccountingDocument,
  AccountingSyncItemRepositoryPort,
} from '../../domain/interface';
import { buildLayout, VoucherAccounts } from '../../domain/util';

import { AccountingConnectionService } from './accounting-connection.service';
import { AccountingMappingService } from './accounting-mapping.service';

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

/**
 * Documents waiting for a file connection (26.09), in the generic layout or
 * the ready-made file of Sepidar, Hamkaran or Mahak (26.11).
 */
@Injectable()
export class AccountingExportService {
  constructor(
    @Inject(ACCOUNTING_SYNC_ITEM_REPOSITORY_TOKEN)
    private readonly items: AccountingSyncItemRepositoryPort,
    private readonly connections: AccountingConnectionService,
    private readonly mappings: AccountingMappingService
  ) {}

  /** The waiting documents as CSV; they are then marked exported. */
  async exportCsv(layout?: AccountingPreset): Promise<string> {
    const connection = await this.connections.getActive();
    const waiting = await this.items.findByStatus(
      AccountingSyncStatus.AWAITING_EXPORT,
      ACCOUNTING_CSV_MAX_ROWS
    );
    const documents = waiting.map(
      item => item.payload as unknown as AccountingDocument
    );
    const table = buildLayout(
      layout ?? connection.preset,
      documents,
      await this.voucherAccounts()
    );
    await this.items.markMany(
      waiting.map(item => item.id),
      { status: AccountingSyncStatus.EXPORTED, processedAt: new Date() }
    );
    return table
      ? CSV_BOM + toCsv(table.header, table.rows)
      : toCsv(EXPORT_HEADER, documents.flatMap(exportRows));
  }

  private async voucherAccounts(): Promise<VoucherAccounts> {
    const lookup = await this.mappings.lookup();
    const code = (key: AccountingLedgerKey) =>
      lookup(AccountingMappingKind.LEDGER_ACCOUNT, key);
    return {
      receivable: code(AccountingLedgerKey.RECEIVABLE),
      tax: code(AccountingLedgerKey.TAX),
      discount: code(AccountingLedgerKey.DISCOUNT),
      bank: code(AccountingLedgerKey.BANK),
    };
  }
}
