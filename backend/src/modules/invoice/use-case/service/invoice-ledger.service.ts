import { todayDateOnly } from '@modules/base/core/domain/util';

import { Inject, Injectable } from '@nestjs/common';

import { INVOICE_REFERENCE_MAX_LENGTH } from '../../domain/constant';
import { Invoice, InvoiceItem } from '../../domain/entity';
import {
  InvoiceKind,
  PaymentDirection,
  PaymentMethod,
} from '../../domain/enum';
import {
  INSTALLMENT_REPOSITORY_TOKEN,
  INVOICE_REPOSITORY_TOKEN,
  InstallmentRepositoryPort,
  InvoiceRepositoryPort,
  PAYMENT_REPOSITORY_TOKEN,
  PaymentRepositoryPort,
} from '../../domain/interface';
import { CreatePaymentRequestDto } from '../dto';
import {
  InvoiceLedgerPort,
  LedgerInstallment,
  LedgerInvoice,
  LedgerPayment,
  LedgerSettlementInput,
} from '../port';

import { PaymentService } from './payment.service';

const FIRST_MATCH = { page: 1, limit: 1 };

const toLedger = (invoice: Invoice, items: InvoiceItem[]): LedgerInvoice => ({
  id: invoice.id,
  number: invoice.number,
  status: invoice.status,
  contactId: invoice.contactId,
  issueDate: invoice.issueDate,
  dueDate: invoice.dueDate,
  subtotal: invoice.subtotal,
  discountTotal: invoice.discountTotal,
  taxTotal: invoice.taxTotal,
  total: invoice.total,
  paidTotal: invoice.paidTotal,
  cancelReason: invoice.cancelReason,
  lines: items.map(item => ({
    productId: item.productId,
    description: item.description,
    unit: item.unit,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    discountAmount: item.discountAmount,
    taxRate: item.taxRate,
    taxAmount: item.taxAmount,
    lineTotal: item.lineTotal,
  })),
});

/** Invoicing as the accounting connection sees it (section 26). */
@Injectable()
export class InvoiceLedgerService implements InvoiceLedgerPort {
  constructor(
    @Inject(INVOICE_REPOSITORY_TOKEN)
    private readonly invoices: InvoiceRepositoryPort,
    @Inject(PAYMENT_REPOSITORY_TOKEN)
    private readonly payments: PaymentRepositoryPort,
    @Inject(INSTALLMENT_REPOSITORY_TOKEN)
    private readonly installments: InstallmentRepositoryPort,
    private readonly paymentService: PaymentService
  ) {}

  async findInvoice(id: string): Promise<LedgerInvoice | null> {
    const invoice = await this.invoices.findById(id);
    return invoice?.kind === InvoiceKind.INVOICE
      ? this.withItems(invoice)
      : null;
  }

  async findInvoiceByNumber(number: number): Promise<LedgerInvoice | null> {
    const page = await this.invoices.findPage(
      { kind: InvoiceKind.INVOICE, number, today: todayDateOnly() },
      FIRST_MATCH
    );
    const [invoice] = page.items;
    return invoice ? this.withItems(invoice) : null;
  }

  async findInvoices(ids: string[]): Promise<LedgerInvoice[]> {
    const invoices = ids.length ? await this.invoices.findByIds(ids) : [];
    return invoices
      .filter(invoice => invoice.kind === InvoiceKind.INVOICE)
      .map(invoice => toLedger(invoice, []));
  }

  async findPayment(id: string): Promise<LedgerPayment | null> {
    const payment = await this.payments.findById(id);
    return payment
      ? {
          id: payment.id,
          contactId: payment.contactId,
          direction: payment.direction,
          amount: payment.amount,
          method: payment.method,
          paidAt: payment.paidAt,
          reference: payment.reference,
        }
      : null;
  }

  async findInstallments(invoiceId: string): Promise<LedgerInstallment[]> {
    const rows = await this.installments.findForInvoice(invoiceId);
    return rows.map(row => ({
      id: row.id,
      dueDate: row.dueDate,
      amount: row.amount,
      paidAmount: row.paidAmount,
    }));
  }

  async recordSettlement(input: LedgerSettlementInput): Promise<string> {
    const invoice = await this.findInvoice(input.invoiceId);
    const request = Object.assign(new CreatePaymentRequestDto(), {
      contactId: invoice?.contactId ?? '',
      direction: PaymentDirection.RECEIPT,
      amount: input.amount,
      method: input.isOnline ? PaymentMethod.ONLINE : PaymentMethod.TRANSFER,
      paidAt: input.paidAt.toISOString(),
      reference: input.reference.slice(0, INVOICE_REFERENCE_MAX_LENGTH),
      allocations: [{ invoiceId: input.invoiceId, amount: input.amount }],
    });
    return (await this.paymentService.create(request)).id;
  }

  private async withItems(invoice: Invoice): Promise<LedgerInvoice> {
    return toLedger(invoice, await this.invoices.findItems(invoice.id));
  }
}
