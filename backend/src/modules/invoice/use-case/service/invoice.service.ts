import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { todayDateOnly } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { discountPercent } from '@modules/catalog/domain/util';
import {
  PRODUCT_LOOKUP_PORT,
  ProductLookupPort,
  ProductSnapshot,
} from '@modules/catalog/use-case/port';
import {
  CONTACT_MERGED_EVENT,
  ContactMergedEvent,
} from '@modules/contact/domain/event';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import { INVOICE_AUDIT_ENTITY, INVOICE_MESSAGES } from '../../domain/constant';
import { Invoice, InvoiceItem } from '../../domain/entity';
import { InvoiceKind, InvoiceStatus } from '../../domain/enum';
import {
  INVOICE_REPOSITORY_TOKEN,
  InvoiceRepositoryPort,
  PAYMENT_REPOSITORY_TOKEN,
  PaymentRepositoryPort,
} from '../../domain/interface';
import { computeLine, computeTotals, LineInput } from '../../domain/util';
import {
  InvoiceItemRequestDto,
  InvoiceItemResponseDto,
  InvoiceListQueryRequestDto,
  InvoicePaymentResponseDto,
  InvoiceResponseDto,
  InvoiceSummaryResponseDto,
  SaveInvoiceRequestDto,
} from '../dto';

const QUOTE_OPEN = [
  InvoiceStatus.DRAFT,
  InvoiceStatus.SENT,
  InvoiceStatus.ACCEPTED,
];

@Injectable()
export class InvoiceService {
  constructor(
    @Inject(INVOICE_REPOSITORY_TOKEN)
    private readonly invoices: InvoiceRepositoryPort,
    @Inject(PAYMENT_REPOSITORY_TOKEN)
    private readonly payments: PaymentRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(PRODUCT_LOOKUP_PORT) private readonly products: ProductLookupPort,
    private readonly context: RequestContextService,
    private readonly audit: AuditService
  ) {}

  async findPage(
    query: InvoiceListQueryRequestDto
  ): Promise<Page<InvoiceResponseDto>> {
    const page = await this.invoices.findPage(
      { ...query, today: todayDateOnly() },
      query.toPageRequest()
    );
    return { ...page, items: await this.toResponses(page.items) };
  }

  async getOne(id: string): Promise<InvoiceResponseDto> {
    const [response] = await this.toResponses([await this.getById(id)]);
    return response;
  }

  async findItems(id: string): Promise<InvoiceItemResponseDto[]> {
    await this.getById(id);
    const items = await this.invoices.findItems(id);
    return items.map(item => InvoiceItemResponseDto.fromEntity(item));
  }

  async findPayments(id: string): Promise<InvoicePaymentResponseDto[]> {
    await this.getById(id);
    const allocations = await this.payments.findAllocationsForInvoice(id);
    const payments = await this.payments.findByIds(
      allocations.map(row => row.paymentId)
    );
    const byId = new Map(payments.map(payment => [payment.id, payment]));
    return allocations.map(row =>
      InvoicePaymentResponseDto.fromEntity(row, byId.get(row.paymentId))
    );
  }

  summarize(): Promise<InvoiceSummaryResponseDto> {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    return this.invoices.summarize(todayDateOnly(), monthStart);
  }

  async create(input: SaveInvoiceRequestDto): Promise<InvoiceResponseDto> {
    await this.checkContacts(input);
    const items = await this.buildItems(input.items, input.contactId);
    const invoice = await this.invoices.saveWithItems(
      {
        ...this.header(input),
        ...computeTotals(items),
        ...(await this.discountCheck(items)),
        status: InvoiceStatus.DRAFT,
        version: 1,
        paidTotal: 0,
        ownerUserId: this.context.getUserId(),
      },
      items
    );
    await this.audit.recordEvent({
      entityType: INVOICE_AUDIT_ENTITY,
      entityId: invoice.id,
      action: AuditAction.CREATE,
    });
    return this.getOne(invoice.id);
  }

  /** Only drafts change; an issued invoice is cancelled and issued again (18.12). */
  async update(
    id: string,
    input: SaveInvoiceRequestDto
  ): Promise<InvoiceResponseDto> {
    const invoice = await this.getById(id);
    if (invoice.status !== InvoiceStatus.DRAFT || invoice.kind !== input.kind) {
      throw AppException.badRequest(INVOICE_MESSAGES.ONLY_DRAFT_EDITABLE);
    }
    await this.checkContacts(input);
    const items = await this.buildItems(input.items, input.contactId);
    const before = { ...invoice };
    const saved = await this.invoices.saveWithItems(
      {
        ...invoice,
        ...this.header(input),
        ...computeTotals(items),
        ...(await this.discountCheck(items)),
      },
      items
    );
    await this.audit.recordChanges(INVOICE_AUDIT_ENTITY, before, saved);
    return this.getOne(id);
  }

  async issue(id: string): Promise<InvoiceResponseDto> {
    const invoice = await this.getById(id);
    if (invoice.status !== InvoiceStatus.DRAFT) {
      throw AppException.badRequest(INVOICE_MESSAGES.WRONG_STATUS);
    }
    if (invoice.needsDiscountApproval) {
      throw AppException.conflict(INVOICE_MESSAGES.DISCOUNT_NEEDS_APPROVAL);
    }
    invoice.status =
      invoice.kind === InvoiceKind.QUOTE
        ? InvoiceStatus.SENT
        : InvoiceStatus.ISSUED;
    invoice.issuedAt = new Date();
    await this.saveWithTrail(invoice, {
      ...invoice,
      status: InvoiceStatus.DRAFT,
    });
    return this.getOne(id);
  }

  /** A manager accepts the discount an expert gave above the limit (09.04, 12.06). */
  async approveDiscount(id: string): Promise<InvoiceResponseDto> {
    const invoice = await this.getById(id);
    if (!invoice.needsDiscountApproval) {
      throw AppException.badRequest(INVOICE_MESSAGES.NO_DISCOUNT_TO_APPROVE);
    }
    const before = { ...invoice };
    invoice.needsDiscountApproval = false;
    invoice.discountApprovedBy = this.context.getUserId();
    await this.saveWithTrail(invoice, before);
    return this.getOne(id);
  }

  async setQuoteStatus(
    id: string,
    status: InvoiceStatus
  ): Promise<InvoiceResponseDto> {
    const quote = await this.getQuote(id);
    if (!QUOTE_OPEN.includes(quote.status)) {
      throw AppException.badRequest(INVOICE_MESSAGES.WRONG_STATUS);
    }
    const before = { ...quote };
    quote.status = status;
    await this.saveWithTrail(quote, before);
    return this.getOne(id);
  }

  async cancel(id: string, reason: string): Promise<InvoiceResponseDto> {
    const invoice = await this.getById(id);
    if (
      invoice.status === InvoiceStatus.CANCELLED ||
      invoice.status === InvoiceStatus.CONVERTED
    ) {
      throw AppException.badRequest(INVOICE_MESSAGES.WRONG_STATUS);
    }
    if (invoice.paidTotal > 0) {
      throw AppException.badRequest(INVOICE_MESSAGES.HAS_PAYMENTS);
    }
    const before = { ...invoice };
    invoice.status = InvoiceStatus.CANCELLED;
    invoice.cancelReason = reason;
    invoice.cancelledAt = new Date();
    await this.saveWithTrail(invoice, before);
    return this.getOne(id);
  }

  /** Quote to invoice draft with the same lines (18.03). */
  async convert(id: string): Promise<InvoiceResponseDto> {
    const quote = await this.getQuote(id);
    if (!QUOTE_OPEN.includes(quote.status)) {
      throw AppException.badRequest(INVOICE_MESSAGES.WRONG_STATUS);
    }
    const items = await this.invoices.findItems(id);
    const invoice = await this.invoices.saveWithItems(
      {
        kind: InvoiceKind.INVOICE,
        status: InvoiceStatus.DRAFT,
        contactId: quote.contactId,
        serviceContactId: quote.serviceContactId,
        issueDate: todayDateOnly(),
        dueDate: null,
        validUntil: null,
        notes: quote.notes,
        version: 1,
        sourceQuoteId: quote.id,
        subtotal: quote.subtotal,
        discountTotal: quote.discountTotal,
        taxTotal: quote.taxTotal,
        total: quote.total,
        paidTotal: 0,
        ownerUserId: this.context.getUserId(),
      },
      items.map(item => this.copyItem(item))
    );
    const before = { ...quote };
    quote.status = InvoiceStatus.CONVERTED;
    await this.saveWithTrail(quote, before);
    return this.getOne(invoice.id);
  }

  /** New version of a quote; the old one is kept as revised (18.02). */
  async revise(id: string): Promise<InvoiceResponseDto> {
    const quote = await this.getQuote(id);
    if (!QUOTE_OPEN.includes(quote.status)) {
      throw AppException.badRequest(INVOICE_MESSAGES.WRONG_STATUS);
    }
    const items = await this.invoices.findItems(id);
    const next = await this.invoices.saveWithItems(
      {
        ...this.withoutIdentity(quote),
        status: InvoiceStatus.DRAFT,
        version: quote.version + 1,
        previousVersionId: quote.id,
        issuedAt: null,
        ownerUserId: this.context.getUserId(),
      },
      items.map(item => this.copyItem(item))
    );
    const before = { ...quote };
    quote.status = InvoiceStatus.REVISED;
    await this.saveWithTrail(quote, before);
    return this.getOne(next.id);
  }

  @OnEvent(CONTACT_MERGED_EVENT, { async: true, promisify: true })
  async onContactMerged(event: ContactMergedEvent): Promise<void> {
    await this.invoices.moveContact(event.sourceId, event.targetId);
    await this.payments.moveContact(event.sourceId, event.targetId);
  }

  async getById(id: string): Promise<Invoice> {
    const invoice = await this.invoices.findById(id);
    if (!invoice) {
      throw AppException.notFound(INVOICE_MESSAGES.NOT_FOUND);
    }
    return invoice;
  }

  async toResponses(invoices: Invoice[]): Promise<InvoiceResponseDto[]> {
    const ids = invoices.flatMap(invoice => [
      invoice.contactId,
      invoice.serviceContactId ?? '',
    ]);
    const names = await this.contacts.findNames(ids);
    const today = todayDateOnly();
    return invoices.map(invoice =>
      InvoiceResponseDto.fromEntity(invoice, names, today)
    );
  }

  private async getQuote(id: string): Promise<Invoice> {
    const invoice = await this.getById(id);
    if (invoice.kind !== InvoiceKind.QUOTE) {
      throw AppException.badRequest(INVOICE_MESSAGES.ONLY_QUOTE);
    }
    return invoice;
  }

  private async saveWithTrail(
    invoice: Invoice,
    before: Invoice
  ): Promise<void> {
    const saved = await this.invoices.save(invoice);
    await this.audit.recordChanges(INVOICE_AUDIT_ENTITY, before, saved);
  }

  private header(input: SaveInvoiceRequestDto): Partial<Invoice> {
    return {
      kind: input.kind,
      contactId: input.contactId,
      serviceContactId: input.serviceContactId ?? null,
      issueDate: input.issueDate.slice(0, 10),
      dueDate: input.dueDate?.slice(0, 10) ?? null,
      validUntil:
        input.kind === InvoiceKind.QUOTE
          ? (input.validUntil?.slice(0, 10) ?? null)
          : null,
      notes: input.notes ?? null,
    };
  }

  private async checkContacts(input: SaveInvoiceRequestDto): Promise<void> {
    const ids = [input.contactId, input.serviceContactId].filter(
      (id): id is string => Boolean(id)
    );
    for (const id of ids) {
      if (!(await this.contacts.exists(id))) {
        throw AppException.notFound(INVOICE_MESSAGES.CONTACT_NOT_FOUND);
      }
    }
  }

  /** Over the limit, an expert's document waits for a manager; a manager's never does. */
  private async discountCheck(
    items: LineInput[]
  ): Promise<Pick<Invoice, 'needsDiscountApproval' | 'discountApprovedBy'>> {
    const isManager = TENANT_WIDE_ROLES.includes(this.context.getActor().role);
    const limit = isManager
      ? null
      : await this.products.findMaxDiscountPercent();
    const isOver =
      limit !== null &&
      items.some(
        item =>
          discountPercent(item.quantity, item.unitPrice, item.discountAmount) >
          limit
      );
    return { needsDiscountApproval: isOver, discountApprovedBy: null };
  }

  private async buildItems(
    inputs: InvoiceItemRequestDto[],
    contactId: string
  ): Promise<Array<LineInput & Partial<InvoiceItem>>> {
    const productIds = inputs
      .map(input => input.productId)
      .filter((id): id is string => Boolean(id));
    const billing = productIds.length
      ? await this.contacts.findBillingInfo(contactId)
      : null;
    const products = await this.products.findSnapshots(
      productIds,
      billing ? { contactId, tags: billing.tags } : null
    );
    return inputs.map(input => this.buildItem(input, products));
  }

  private buildItem(
    input: InvoiceItemRequestDto,
    products: Map<string, ProductSnapshot>
  ): LineInput & Partial<InvoiceItem> {
    const product = this.findProduct(input, products);
    const description = input.description?.trim() || product?.name;
    if (!description) {
      throw AppException.badRequest(INVOICE_MESSAGES.ITEMS_REQUIRED);
    }
    const line = this.toLine(input, product);
    const amounts = computeLine(line);
    return {
      ...line,
      productId: input.productId ?? null,
      description,
      unit: input.unit ?? product?.unit ?? null,
      taxAmount: amounts.taxAmount,
      lineTotal: amounts.lineTotal,
    };
  }

  private findProduct(
    input: InvoiceItemRequestDto,
    products: Map<string, ProductSnapshot>
  ): ProductSnapshot | undefined {
    if (!input.productId) return undefined;
    const product = products.get(input.productId);
    if (!product) {
      throw AppException.notFound(INVOICE_MESSAGES.PRODUCT_NOT_FOUND);
    }
    return product;
  }

  /** Line values fall back to the product's price and tax rate. */
  private toLine(
    input: InvoiceItemRequestDto,
    product: ProductSnapshot | undefined
  ): LineInput {
    return {
      quantity: input.quantity,
      unitPrice: input.unitPrice ?? product?.unitPrice ?? 0,
      discountAmount: input.discountAmount ?? 0,
      taxRate: input.taxRate ?? product?.taxRate ?? 0,
    };
  }

  private copyItem(item: InvoiceItem): Partial<InvoiceItem> {
    return {
      productId: item.productId,
      description: item.description,
      unit: item.unit,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      discountAmount: item.discountAmount,
      taxRate: item.taxRate,
      taxAmount: item.taxAmount,
      lineTotal: item.lineTotal,
    };
  }

  private withoutIdentity(invoice: Invoice): Partial<Invoice> {
    const {
      id: _id,
      number: _number,
      createdAt: _created,
      updatedAt: _updated,
      deletedAt: _deleted,
      ...rest
    } = invoice;
    return rest;
  }
}
