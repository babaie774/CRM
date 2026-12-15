import { AuditService } from '@modules/base/audit/use-case/service';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { ProductLookupPort } from '@modules/catalog/use-case/port';
import { ContactReferencePort } from '@modules/contact/use-case/port';

import { INVOICE_MESSAGES } from '../../domain/constant';
import { Invoice, InvoiceItem } from '../../domain/entity';
import { InvoiceKind, InvoiceStatus } from '../../domain/enum';
import {
  InvoiceRepositoryPort,
  PaymentRepositoryPort,
} from '../../domain/interface';
import { SaveInvoiceRequestDto } from '../dto';

import { InvoiceService } from './invoice.service';

const ACTOR_ID = 'user-1';
const PRICE = 1_000_000;
const TAX_RATE = 10;
const QUANTITY = 2;
const PAID = 500;

const invoice = (values: Partial<Invoice> = {}): Invoice =>
  Object.assign(new Invoice(), {
    id: 'invoice-1',
    tenantId: 'tenant-a',
    kind: InvoiceKind.INVOICE,
    number: 1,
    status: InvoiceStatus.DRAFT,
    contactId: 'contact-1',
    serviceContactId: null,
    issueDate: '2026-12-14',
    dueDate: null,
    validUntil: null,
    version: 1,
    previousVersionId: null,
    sourceQuoteId: null,
    subtotal: 0,
    discountTotal: 0,
    taxTotal: 0,
    total: 0,
    paidTotal: 0,
    notes: null,
    cancelReason: null,
    ownerUserId: ACTOR_ID,
    issuedAt: null,
    cancelledAt: null,
    createdAt: new Date(),
    ...values,
  });

function setup(current = invoice()) {
  const invoices = {
    findById: jest.fn().mockResolvedValue(current),
    findItems: jest.fn().mockResolvedValue([]),
    save: jest.fn(async (row: Invoice) => row),
    saveWithItems: jest.fn(
      async (row: Partial<Invoice>, _items: Partial<InvoiceItem>[]) =>
        invoice({ ...row, id: row.id ?? 'invoice-new' })
    ),
    moveContact: jest.fn(),
  };
  const payments = { moveContact: jest.fn() };
  const contacts = {
    exists: jest.fn().mockResolvedValue(true),
    findNames: jest.fn().mockResolvedValue(new Map()),
    findBillingInfo: jest.fn().mockResolvedValue({ tags: [] }),
  };
  const products = {
    findMaxDiscountPercent: jest.fn().mockResolvedValue(null),
    findSnapshots: jest.fn().mockResolvedValue(
      new Map([
        [
          'product-1',
          {
            id: 'product-1',
            name: 'Course',
            unit: 'seat',
            unitPrice: PRICE,
            taxRate: TAX_RATE,
          },
        ],
      ])
    ),
  };
  const context = {
    getUserId: () => ACTOR_ID,
    getActor: () => ({ userId: ACTOR_ID, role: 'AGENT' }),
  };
  const audit = { recordEvent: jest.fn(), recordChanges: jest.fn() };
  const service = new InvoiceService(
    invoices as unknown as InvoiceRepositoryPort,
    payments as unknown as PaymentRepositoryPort,
    contacts as unknown as ContactReferencePort,
    products as unknown as ProductLookupPort,
    context as unknown as RequestContextService,
    audit as unknown as AuditService
  );
  return { service, invoices, payments, contacts, products };
}

const saveInput = (values: Partial<SaveInvoiceRequestDto> = {}) =>
  Object.assign(new SaveInvoiceRequestDto(), {
    kind: InvoiceKind.INVOICE,
    contactId: 'contact-1',
    issueDate: '2026-12-14T10:00:00.000Z',
    items: [{ productId: 'product-1', quantity: QUANTITY }],
    ...values,
  });

const expectError = (statusCode: number, message: string) =>
  expect.objectContaining({ statusCode, message });

const badRequest = AppException.badRequest().statusCode;
const notFound = AppException.notFound().statusCode;

describe('InvoiceService', () => {
  describe('create', () => {
    it('fills a line from the product and computes the totals', async () => {
      const t = setup();
      await t.service.create(saveInput());

      const [header, items] = t.invoices.saveWithItems.mock.calls[0];
      expect(items[0]).toMatchObject({
        description: 'Course',
        unit: 'seat',
        unitPrice: PRICE,
        taxRate: TAX_RATE,
        taxAmount: (PRICE * QUANTITY * TAX_RATE) / 100,
      });
      expect(header).toMatchObject({
        status: InvoiceStatus.DRAFT,
        issueDate: '2026-12-14',
        subtotal: PRICE * QUANTITY,
        total: PRICE * QUANTITY * 1.1,
        paidTotal: 0,
        ownerUserId: ACTOR_ID,
        validUntil: null,
      });
    });

    it('refuses an unknown contact or product, and a line with no name', async () => {
      const t = setup();
      t.contacts.exists.mockResolvedValueOnce(false);
      await expect(t.service.create(saveInput())).rejects.toEqual(
        expectError(notFound, INVOICE_MESSAGES.CONTACT_NOT_FOUND)
      );
      await expect(
        t.service.create(
          saveInput({ items: [{ productId: 'other-tenant', quantity: 1 }] })
        )
      ).rejects.toEqual(
        expectError(notFound, INVOICE_MESSAGES.PRODUCT_NOT_FOUND)
      );
      await expect(
        t.service.create(saveInput({ items: [{ quantity: 1, unitPrice: 5 }] }))
      ).rejects.toEqual(
        expectError(badRequest, INVOICE_MESSAGES.ITEMS_REQUIRED)
      );
      expect(t.invoices.saveWithItems).not.toHaveBeenCalled();
    });
  });

  it('edits only drafts of the same kind', async () => {
    const issued = setup(invoice({ status: InvoiceStatus.ISSUED }));
    await expect(
      issued.service.update('invoice-1', saveInput())
    ).rejects.toEqual(
      expectError(badRequest, INVOICE_MESSAGES.ONLY_DRAFT_EDITABLE)
    );
    const draft = setup();
    await expect(
      draft.service.update('invoice-1', saveInput({ kind: InvoiceKind.QUOTE }))
    ).rejects.toEqual(
      expectError(badRequest, INVOICE_MESSAGES.ONLY_DRAFT_EDITABLE)
    );
  });

  it('issues an invoice as issued and a quote as sent', async () => {
    const bill = setup();
    await bill.service.issue('invoice-1');
    expect(bill.invoices.save).toHaveBeenCalledWith(
      expect.objectContaining({
        status: InvoiceStatus.ISSUED,
        issuedAt: expect.any(Date),
      })
    );
    const quote = setup(invoice({ kind: InvoiceKind.QUOTE }));
    await quote.service.issue('invoice-1');
    expect(quote.invoices.save).toHaveBeenCalledWith(
      expect.objectContaining({ status: InvoiceStatus.SENT })
    );
  });

  it('will not cancel a paid or already cancelled invoice', async () => {
    const paid = setup(
      invoice({ status: InvoiceStatus.ISSUED, paidTotal: PAID })
    );
    await expect(paid.service.cancel('invoice-1', 'x')).rejects.toEqual(
      expectError(badRequest, INVOICE_MESSAGES.HAS_PAYMENTS)
    );
    const cancelled = setup(invoice({ status: InvoiceStatus.CANCELLED }));
    await expect(cancelled.service.cancel('invoice-1', 'x')).rejects.toEqual(
      expectError(badRequest, INVOICE_MESSAGES.WRONG_STATUS)
    );
    const open = setup(invoice({ status: InvoiceStatus.ISSUED }));
    await open.service.cancel('invoice-1', 'wrong amount');
    expect(open.invoices.save).toHaveBeenCalledWith(
      expect.objectContaining({
        status: InvoiceStatus.CANCELLED,
        cancelReason: 'wrong amount',
      })
    );
  });

  describe('quotes', () => {
    const quote = (values: Partial<Invoice> = {}) =>
      invoice({
        kind: InvoiceKind.QUOTE,
        status: InvoiceStatus.SENT,
        ...values,
      });

    it('converts an open quote into a new invoice draft', async () => {
      const t = setup(quote({ total: PRICE }));
      await t.service.convert('invoice-1');
      expect(t.invoices.saveWithItems.mock.calls[0][0]).toMatchObject({
        kind: InvoiceKind.INVOICE,
        status: InvoiceStatus.DRAFT,
        sourceQuoteId: 'invoice-1',
        total: PRICE,
        paidTotal: 0,
      });
      expect(t.invoices.save).toHaveBeenCalledWith(
        expect.objectContaining({ status: InvoiceStatus.CONVERTED })
      );
    });

    it('revises a quote into the next version without its identity', async () => {
      const t = setup(quote({ version: 2 }));
      await t.service.revise('invoice-1');
      const next = t.invoices.saveWithItems.mock.calls[0][0];
      expect(next).toMatchObject({
        version: 3,
        previousVersionId: 'invoice-1',
        status: InvoiceStatus.DRAFT,
      });
      expect(next).not.toHaveProperty('id');
      expect(next).not.toHaveProperty('number');
    });

    it('refuses quote actions on an invoice or a closed quote', async () => {
      const bill = setup();
      await expect(bill.service.convert('invoice-1')).rejects.toEqual(
        expectError(badRequest, INVOICE_MESSAGES.ONLY_QUOTE)
      );
      const closed = setup(quote({ status: InvoiceStatus.CONVERTED }));
      await expect(closed.service.revise('invoice-1')).rejects.toEqual(
        expectError(badRequest, INVOICE_MESSAGES.WRONG_STATUS)
      );
      await expect(
        closed.service.setQuoteStatus('invoice-1', InvoiceStatus.ACCEPTED)
      ).rejects.toEqual(expectError(badRequest, INVOICE_MESSAGES.WRONG_STATUS));
    });
  });

  it('returns 404 for an invoice the repository cannot see', async () => {
    const t = setup();
    t.invoices.findById.mockResolvedValue(null);
    await expect(t.service.getOne('invoice-x')).rejects.toEqual(
      expectError(notFound, INVOICE_MESSAGES.NOT_FOUND)
    );
  });

  it('moves invoices and payments when two contacts merge', async () => {
    const t = setup();
    await t.service.onContactMerged({ sourceId: 'a', targetId: 'b' } as never);
    expect(t.invoices.moveContact).toHaveBeenCalledWith('a', 'b');
    expect(t.payments.moveContact).toHaveBeenCalledWith('a', 'b');
  });
});
