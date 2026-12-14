import { PackageKey } from '@modules/base/auth/domain/enum';
import {
  ImportField,
  ImportFieldKind,
  ImportRow,
  ImportSkipReason,
} from '@modules/base/data-import/domain/interface';
import {
  CONTACT_LINK_FIELDS,
  importField,
} from '@modules/base/data-import/domain/util';
import {
  ImportRegistryService,
  RegisteredImportTarget,
} from '@modules/base/data-import/use-case/service';
import {
  CONTACT_INTAKE_PORT,
  ContactIntakePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { INVOICE_TEXT_MAX_LENGTH } from '../../domain/constant';
import {
  InvoiceKind,
  PaymentDirection,
  PaymentMethod,
} from '../../domain/enum';
import { InvoiceService, PaymentService } from '../../use-case/service';

import {
  INVOICE_IMPORT_ALIASES as ALIASES,
  INVOICE_IMPORT_ITEM,
  invoiceImportNote,
} from './invoice-import-columns-i18n';

const NAME_LENGTH = 160;

/**
 * Invoices from another CRM (16.07): issued with today's numbering, one line
 * for the total, the old number in the notes, and any paid amount recorded.
 */
@Injectable()
export class InvoiceImportTarget extends RegisteredImportTarget {
  readonly key = 'invoices';
  readonly packageKey = PackageKey.CORE;
  readonly order = 3;
  readonly fields: ImportField[] = [
    ...CONTACT_LINK_FIELDS,
    importField('date', ImportFieldKind.DATE, ALIASES.date, true),
    importField('total', ImportFieldKind.MONEY, ALIASES.total, true),
    importField('paidAmount', ImportFieldKind.MONEY, ALIASES.paidAmount),
    importField('number', ImportFieldKind.TEXT, ALIASES.number),
    importField('title', ImportFieldKind.TEXT, ALIASES.title),
    importField('dueDate', ImportFieldKind.DATE, ALIASES.dueDate),
  ];

  constructor(
    registry: ImportRegistryService,
    private readonly invoices: InvoiceService,
    private readonly payments: PaymentService,
    @Inject(CONTACT_INTAKE_PORT) private readonly contacts: ContactIntakePort
  ) {
    super(registry);
  }

  async importRow(row: ImportRow): Promise<ImportSkipReason | null> {
    if (!row.contactPhone || !row.date || !row.total) {
      return ImportSkipReason.MISSING_VALUE;
    }
    const total = Number(row.total);
    const contact = await this.contacts.findOrCreate({
      name: (row.contactName ?? row.contactPhone).slice(0, NAME_LENGTH),
      phone: row.contactPhone,
    });
    const draft = await this.invoices.create({
      kind: InvoiceKind.INVOICE,
      contactId: contact.id,
      issueDate: row.date,
      dueDate: row.dueDate,
      notes: row.number ? invoiceImportNote(row.number) : undefined,
      items: [
        {
          description: (row.title ?? INVOICE_IMPORT_ITEM).slice(
            0,
            INVOICE_TEXT_MAX_LENGTH
          ),
          quantity: 1,
          unitPrice: total,
        },
      ],
    });
    await this.invoices.issue(draft.id);
    const paid = Math.min(Number(row.paidAmount ?? 0), total);
    if (paid > 0) {
      await this.payments.create({
        contactId: contact.id,
        direction: PaymentDirection.RECEIPT,
        amount: paid,
        method: PaymentMethod.TRANSFER,
        paidAt: row.date,
        allocations: [{ invoiceId: draft.id, amount: paid }],
      });
    }
    return null;
  }
}
