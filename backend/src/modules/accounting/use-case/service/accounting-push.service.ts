import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  INVOICE_LEDGER_PORT,
  InvoiceLedgerPort,
  LedgerInvoice,
} from '@modules/invoice/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { ACCOUNTING_ERROR_MAX_LENGTH } from '../../domain/constant';
import { AccountingConnection, AccountingSyncItem } from '../../domain/entity';
import {
  AccountingDirection,
  AccountingDocumentType,
  AccountingMappingKind,
  AccountingOwner,
  AccountingSyncStatus,
} from '../../domain/enum';
import {
  ACCOUNTING_SYNC_ITEM_REPOSITORY_TOKEN,
  AccountingDocument,
  AccountingSyncItemRepositoryPort,
} from '../../domain/interface';
import { buildInvoiceDocument, buildReceiptDocument } from '../../domain/util';

import { AccountingConnectionService } from './accounting-connection.service';
import { AccountingMappingService } from './accounting-mapping.service';

/** Invoice statuses that exist in the books. */
const BOOKED = ['issued', 'partially_paid', 'paid'];
const CANCELLED = 'cancelled';
const RECEIPT = 'receipt';
/** Sent, or on its way: never sent again (26.07). */
const SETTLED = [
  AccountingSyncStatus.SENT,
  AccountingSyncStatus.EXPORTED,
  AccountingSyncStatus.AWAITING_EXPORT,
  AccountingSyncStatus.IGNORED,
];
const DELIVERED = [AccountingSyncStatus.SENT, AccountingSyncStatus.EXPORTED];

export type PushOutcome = Record<string, unknown>;

interface InvoiceTarget {
  type: AccountingDocumentType.INVOICE | AccountingDocumentType.CREDIT_NOTE;
  key: string;
  /** The accounting software's number of the invoice a return corrects. */
  reference: string | null;
}

/** Not a passing failure: retrying cannot help until someone adds a mapping. */
class MissingMappingError extends Error {}

/**
 * Sends issued invoices, returns from sale and receipts (26.03), each once
 * under its own key (26.07). A failure is logged on the item and thrown,
 * so the queue retries it (26.06).
 */
@Injectable()
export class AccountingPushService {
  constructor(
    @Inject(ACCOUNTING_SYNC_ITEM_REPOSITORY_TOKEN)
    private readonly items: AccountingSyncItemRepositoryPort,
    @Inject(INVOICE_LEDGER_PORT) private readonly ledger: InvoiceLedgerPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    private readonly connections: AccountingConnectionService,
    private readonly mappings: AccountingMappingService
  ) {}

  async push(recordType: string, recordId: string): Promise<PushOutcome> {
    const connection = await this.connections.findActive();
    if (!connection) return { outcome: 'no_connection' };
    if (recordType === 'invoice') return this.pushInvoice(connection, recordId);
    if (recordType === 'payment') return this.pushReceipt(connection, recordId);
    return { outcome: 'ignored' };
  }

  private async pushInvoice(
    connection: AccountingConnection,
    id: string
  ): Promise<PushOutcome> {
    const invoice = await this.ledger.findInvoice(id);
    if (!invoice) return { outcome: 'not_found' };
    const invoiceKey = `invoice:${id}`;
    if (BOOKED.includes(invoice.status)) {
      return this.deliverInvoice(connection, invoice, {
        type: AccountingDocumentType.INVOICE,
        key: invoiceKey,
        reference: null,
      });
    }
    if (invoice.status !== CANCELLED) return { outcome: 'not_booked' };
    const original = await this.items.findByKey(invoiceKey);
    if (!original || !DELIVERED.includes(original.status)) {
      if (original && original.status !== AccountingSyncStatus.IGNORED) {
        await this.items.save({
          ...original,
          status: AccountingSyncStatus.IGNORED,
        });
      }
      return { outcome: 'never_sent' };
    }
    return this.deliverInvoice(connection, invoice, {
      type: AccountingDocumentType.CREDIT_NOTE,
      key: `credit_note:${id}`,
      reference: original.externalRef,
    });
  }

  private async deliverInvoice(
    connection: AccountingConnection,
    invoice: LedgerInvoice,
    target: InvoiceTarget
  ): Promise<PushOutcome> {
    const { type, key, reference } = target;
    const existing = await this.items.findByKey(key);
    if (existing && SETTLED.includes(existing.status)) {
      return { outcome: 'already_sent', itemId: existing.id };
    }
    const document = buildInvoiceDocument({
      type,
      idempotencyKey: key,
      invoice,
      contact: await this.contacts.findMessagingInfo(invoice.contactId),
      reference,
      mappings: await this.mappings.lookup(),
      settings: connection,
    });
    const item = await this.items.save({
      ...(existing ?? {
        direction: AccountingDirection.OUTBOUND,
        documentType: type,
        idempotencyKey: key,
        recordId: invoice.id,
        invoiceId: invoice.id,
      }),
      status: AccountingSyncStatus.PENDING,
      payload: document as unknown as Record<string, unknown>,
      error: null,
    });
    return this.send(connection, item, document);
  }

  private async pushReceipt(
    connection: AccountingConnection,
    id: string
  ): Promise<PushOutcome> {
    if (connection.ownership.payment !== AccountingOwner.CRM) {
      return { outcome: 'payments_owned_by_accounting' };
    }
    const payment = await this.ledger.findPayment(id);
    if (!payment || payment.direction !== RECEIPT)
      return { outcome: 'ignored' };
    const key = `receipt:${id}`;
    const existing = await this.items.findByKey(key);
    if (existing && SETTLED.includes(existing.status)) {
      return { outcome: 'already_sent', itemId: existing.id };
    }
    const document = buildReceiptDocument({
      idempotencyKey: key,
      payment,
      contact: await this.contacts.findMessagingInfo(payment.contactId),
      mappings: await this.mappings.lookup(),
      settings: connection,
    });
    const item = await this.items.save({
      ...(existing ?? {
        direction: AccountingDirection.OUTBOUND,
        documentType: AccountingDocumentType.RECEIPT,
        idempotencyKey: key,
        recordId: payment.id,
      }),
      status: AccountingSyncStatus.PENDING,
      payload: document as unknown as Record<string, unknown>,
      error: null,
    });
    return this.send(connection, item, document);
  }

  private async send(
    connection: AccountingConnection,
    item: AccountingSyncItem,
    document: AccountingDocument
  ): Promise<PushOutcome> {
    const attempts = item.attempts + 1;
    try {
      this.checkOwnedCodes(connection, document);
      const result = await this.connections
        .connector(connection.provider)
        .send(await this.connections.endpoint(), document);
      const status = result.isDeferred
        ? AccountingSyncStatus.AWAITING_EXPORT
        : AccountingSyncStatus.SENT;
      await this.items.save({
        ...item,
        status,
        attempts,
        externalRef: result.externalRef,
        processedAt: result.isDeferred ? null : new Date(),
        error: null,
      });
      if (result.counterpartyCode && !document.counterparty.code) {
        await this.mappings.remember(
          AccountingMappingKind.COUNTERPARTY,
          document.counterparty.crmId,
          result.counterpartyCode,
          document.counterparty.name
        );
      }
      return {
        outcome: status,
        itemId: item.id,
        externalRef: result.externalRef,
      };
    } catch (error) {
      const message = (
        error instanceof Error ? error.message : String(error)
      ).slice(0, ACCOUNTING_ERROR_MAX_LENGTH);
      await this.items.save({
        ...item,
        status: AccountingSyncStatus.FAILED,
        attempts,
        error: message,
      });
      if (error instanceof MissingMappingError) {
        return { outcome: 'missing_mapping', itemId: item.id };
      }
      throw error;
    }
  }

  /** When the accounting software owns a kind of data, its code must exist (26.05). */
  private checkOwnedCodes(
    connection: AccountingConnection,
    document: AccountingDocument
  ): void {
    const { ownership } = connection;
    if (
      ownership.counterparty === AccountingOwner.ACCOUNTING &&
      !document.counterparty.code
    ) {
      throw new MissingMappingError(
        `Counterparty ${document.counterparty.crmId} has no code; add a mapping`
      );
    }
    if (
      ownership.product === AccountingOwner.ACCOUNTING &&
      document.lines.some(line => !line.productCode)
    ) {
      throw new MissingMappingError(
        'A line has no product code; add a mapping'
      );
    }
  }
}
