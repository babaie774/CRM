import { addMonthsToDate, todayDateOnly } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { INVOICE_MESSAGES } from '../../domain/constant';
import { InvoiceKind, InvoiceStatus } from '../../domain/enum';
import {
  INSTALLMENT_REPOSITORY_TOKEN,
  InstallmentRepositoryPort,
  INVOICE_REPOSITORY_TOKEN,
  InvoiceRepositoryPort,
} from '../../domain/interface';
import { splitInstallments, spreadPaid } from '../../domain/util';
import { InstallmentPlanRequestDto, InstallmentResponseDto } from '../dto';

const PLANNABLE = [InvoiceStatus.ISSUED, InvoiceStatus.PARTIALLY_PAID];

/** Payment plan of an invoice (18.09). */
@Injectable()
export class InstallmentService {
  constructor(
    @Inject(INSTALLMENT_REPOSITORY_TOKEN)
    private readonly installments: InstallmentRepositoryPort,
    @Inject(INVOICE_REPOSITORY_TOKEN)
    private readonly invoices: InvoiceRepositoryPort
  ) {}

  async findForInvoice(invoiceId: string): Promise<InstallmentResponseDto[]> {
    await this.getInvoice(invoiceId);
    const rows = await this.installments.findForInvoice(invoiceId);
    const today = todayDateOnly();
    return rows.map(row => InstallmentResponseDto.fromEntity(row, today));
  }

  /** Replaces the plan: the unpaid balance is split, already paid money fills the first rows. */
  async plan(
    invoiceId: string,
    input: InstallmentPlanRequestDto
  ): Promise<InstallmentResponseDto[]> {
    const invoice = await this.getInvoice(invoiceId);
    if (
      invoice.kind !== InvoiceKind.INVOICE ||
      !PLANNABLE.includes(invoice.status)
    ) {
      throw AppException.badRequest(INVOICE_MESSAGES.WRONG_STATUS);
    }
    const amounts = splitInstallments(invoice.total, input.count);
    const paid = spreadPaid(amounts, invoice.paidTotal);
    const firstDueDate = input.firstDueDate.slice(0, 10);
    const interval = input.intervalMonths ?? 1;
    await this.installments.replaceForInvoice(
      invoiceId,
      amounts.map((amount, index) => ({
        dueDate: addMonthsToDate(firstDueDate, index * interval),
        amount,
        paidAmount: paid[index],
        reminderSentAt: null,
      }))
    );
    return this.findForInvoice(invoiceId);
  }

  /** Called after a payment change: spreads each invoice's paid total over its plan again. */
  async syncPaid(invoiceIds: string[]): Promise<void> {
    const ids = Array.from(new Set(invoiceIds));
    if (!ids.length) return;
    const invoices = await this.invoices.findByIds(ids);
    for (const invoice of invoices) {
      const rows = await this.installments.findForInvoice(invoice.id);
      if (!rows.length) continue;
      const paid = spreadPaid(
        rows.map(row => row.amount),
        invoice.paidTotal
      );
      rows.forEach((row, index) => {
        row.paidAmount = paid[index];
      });
      await this.installments.saveMany(rows);
    }
  }

  private async getInvoice(invoiceId: string) {
    const invoice = await this.invoices.findById(invoiceId);
    if (!invoice) {
      throw AppException.notFound(INVOICE_MESSAGES.NOT_FOUND);
    }
    return invoice;
  }
}
