import { todayDateOnly } from '@modules/base/core/domain/util';

import { Injectable } from '@nestjs/common';

import { InvoiceKind } from '../../domain/enum';
import {
  DraftInvoiceInput,
  DraftInvoiceResult,
  InvoiceDraftPort,
} from '../port';

import { InvoiceService } from './invoice.service';

/** Invoices requested by other modules; tax comes from the products unless a line sets it. */
@Injectable()
export class InvoiceDraftService implements InvoiceDraftPort {
  constructor(private readonly invoices: InvoiceService) {}

  async createDraftInvoice(
    input: DraftInvoiceInput
  ): Promise<DraftInvoiceResult> {
    const invoice = await this.invoices.create({
      kind: InvoiceKind.INVOICE,
      contactId: input.contactId,
      serviceContactId: input.serviceContactId ?? undefined,
      issueDate: todayDateOnly(),
      dueDate: input.dueDate ?? undefined,
      notes: input.notes ?? undefined,
      items: input.lines.map(line => ({
        productId: line.productId ?? undefined,
        description: line.description,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        discountAmount: line.discountAmount,
        taxRate: line.taxRate,
      })),
    });
    if (input.isIssued) await this.invoices.issue(invoice.id);
    return { id: invoice.id, number: invoice.number };
  }
}
