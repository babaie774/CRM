import { todayDateOnly } from '@modules/base/core/domain/util';

import { Injectable } from '@nestjs/common';

import { InvoiceKind } from '../../domain/enum';
import {
  DraftInvoiceInput,
  DraftInvoiceResult,
  InvoiceDraftPort,
} from '../port';

import { InvoiceService } from './invoice.service';

/** Draft invoices requested by other modules; tax comes from the products as usual. */
@Injectable()
export class InvoiceDraftService implements InvoiceDraftPort {
  constructor(private readonly invoices: InvoiceService) {}

  async createDraftInvoice(
    input: DraftInvoiceInput
  ): Promise<DraftInvoiceResult> {
    const invoice = await this.invoices.create({
      kind: InvoiceKind.INVOICE,
      contactId: input.contactId,
      issueDate: todayDateOnly(),
      notes: input.notes ?? undefined,
      items: input.lines.map(line => ({
        productId: line.productId ?? undefined,
        description: line.description,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
      })),
    });
    return { id: invoice.id, number: invoice.number };
  }
}
