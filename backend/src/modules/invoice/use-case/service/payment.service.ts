import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { toDateOnly } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  INVOICE_MESSAGES,
  INVOICE_STATEMENT_MAX_ROWS,
} from '../../domain/constant';
import { Invoice, Payment } from '../../domain/entity';
import {
  InvoiceKind,
  InvoiceStatus,
  PaymentDirection,
} from '../../domain/enum';
import {
  INVOICE_REPOSITORY_TOKEN,
  InvoiceRepositoryPort,
  PAYMENT_REPOSITORY_TOKEN,
  PaymentRepositoryPort,
} from '../../domain/interface';
import {
  AllocationRequestDto,
  CreatePaymentRequestDto,
  PaymentListQueryRequestDto,
  PaymentResponseDto,
  StatementRowResponseDto,
} from '../dto';

import { InstallmentService } from './installment.service';

const PAYMENT_AUDIT_ENTITY = 'payment';
const PAYABLE = [InvoiceStatus.ISSUED, InvoiceStatus.PARTIALLY_PAID];
const STATEMENT_SKIPPED = [InvoiceStatus.DRAFT, InvoiceStatus.CANCELLED];

@Injectable()
export class PaymentService {
  constructor(
    @Inject(PAYMENT_REPOSITORY_TOKEN)
    private readonly payments: PaymentRepositoryPort,
    @Inject(INVOICE_REPOSITORY_TOKEN)
    private readonly invoices: InvoiceRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    private readonly installments: InstallmentService,
    private readonly context: RequestContextService,
    private readonly audit: AuditService
  ) {}

  async findPage(
    query: PaymentListQueryRequestDto
  ): Promise<Page<PaymentResponseDto>> {
    const page = await this.payments.findPage(
      query.contactId,
      query.toPageRequest()
    );
    return { ...page, items: await this.toResponses(page.items) };
  }

  /** Records money in or out; a receipt may settle open invoices of the same contact (18.06, 18.08). */
  async create(input: CreatePaymentRequestDto): Promise<PaymentResponseDto> {
    if (!(await this.contacts.exists(input.contactId))) {
      throw AppException.notFound(INVOICE_MESSAGES.CONTACT_NOT_FOUND);
    }
    const allocations =
      input.direction === PaymentDirection.RECEIPT
        ? (input.allocations ?? [])
        : [];
    await this.checkAllocations(input, allocations);
    const payment = await this.payments.createWithAllocations(
      {
        contactId: input.contactId,
        direction: input.direction,
        amount: input.amount,
        method: input.method,
        paidAt: new Date(input.paidAt),
        reference: input.reference?.trim() || null,
        note: input.note?.trim() || null,
        ownerUserId: this.context.getUserId(),
      },
      allocations.map(row => ({ invoiceId: row.invoiceId, amount: row.amount }))
    );
    await this.installments.syncPaid(allocations.map(row => row.invoiceId));
    await this.audit.recordEvent({
      entityType: PAYMENT_AUDIT_ENTITY,
      entityId: payment.id,
      action: AuditAction.CREATE,
    });
    const [response] = await this.toResponses([payment]);
    return response;
  }

  async remove(id: string): Promise<void> {
    const payment = await this.payments.findById(id);
    if (!payment) {
      throw AppException.notFound(INVOICE_MESSAGES.PAYMENT_NOT_FOUND);
    }
    const invoiceIds = await this.payments.removeWithAllocations(id);
    await this.installments.syncPaid(invoiceIds);
    await this.audit.recordEvent({
      entityType: PAYMENT_AUDIT_ENTITY,
      entityId: id,
      action: AuditAction.DELETE,
    });
  }

  /** Contact statement: issued invoices as debit, receipts as credit, refunds as debit (18.10). */
  async statement(contactId: string): Promise<StatementRowResponseDto[]> {
    if (!(await this.contacts.exists(contactId))) {
      throw AppException.notFound(INVOICE_MESSAGES.CONTACT_NOT_FOUND);
    }
    const [invoices, payments] = await Promise.all([
      this.invoices.findForContact(contactId, INVOICE_STATEMENT_MAX_ROWS),
      this.payments.findForContact(contactId, INVOICE_STATEMENT_MAX_ROWS),
    ]);
    const rows = [
      ...invoices
        .filter(invoice => !STATEMENT_SKIPPED.includes(invoice.status))
        .map(invoice => this.invoiceRow(invoice)),
      ...payments.map(payment => this.paymentRow(payment)),
    ].sort((first, second) => first.date.localeCompare(second.date));
    let balance = 0;
    return rows.map(row => {
      balance += row.debit - row.credit;
      return { ...row, balance };
    });
  }

  private async checkAllocations(
    input: CreatePaymentRequestDto,
    allocations: AllocationRequestDto[]
  ): Promise<void> {
    const total = allocations.reduce((sum, row) => sum + row.amount, 0);
    if (total > input.amount) {
      throw AppException.badRequest(INVOICE_MESSAGES.ALLOCATION_TOO_LARGE);
    }
    const ids = allocations.map(row => row.invoiceId);
    if (new Set(ids).size !== ids.length) {
      throw AppException.badRequest(INVOICE_MESSAGES.ALLOCATION_WRONG_INVOICE);
    }
    const invoices = new Map(
      (await this.invoices.findByIds(ids)).map(invoice => [invoice.id, invoice])
    );
    for (const row of allocations) {
      const invoice = invoices.get(row.invoiceId);
      const isValid =
        invoice?.kind === InvoiceKind.INVOICE &&
        invoice.contactId === input.contactId &&
        PAYABLE.includes(invoice.status);
      if (!invoice || !isValid) {
        throw AppException.badRequest(
          INVOICE_MESSAGES.ALLOCATION_WRONG_INVOICE
        );
      }
      if (row.amount > invoice.total - invoice.paidTotal) {
        throw AppException.badRequest(INVOICE_MESSAGES.ALLOCATION_TOO_LARGE);
      }
    }
  }

  private invoiceRow(
    invoice: Invoice
  ): Omit<StatementRowResponseDto, 'balance'> {
    return {
      date: invoice.issueDate,
      rowType: 'invoice',
      documentId: invoice.id,
      invoiceNumber: invoice.number,
      debit: invoice.total,
      credit: 0,
    };
  }

  private paymentRow(
    payment: Payment
  ): Omit<StatementRowResponseDto, 'balance'> {
    const isReceipt = payment.direction === PaymentDirection.RECEIPT;
    return {
      date: toDateOnly(payment.paidAt),
      rowType: isReceipt ? 'receipt' : 'refund',
      documentId: payment.id,
      invoiceNumber: null,
      debit: isReceipt ? 0 : payment.amount,
      credit: isReceipt ? payment.amount : 0,
    };
  }

  private async toResponses(
    payments: Payment[]
  ): Promise<PaymentResponseDto[]> {
    const names = await this.contacts.findNames(
      payments.map(payment => payment.contactId)
    );
    return payments.map(payment =>
      PaymentResponseDto.fromEntity(payment, names)
    );
  }
}
