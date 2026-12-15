import { AccessSection } from '@modules/base/auth/domain/enum';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, In, Repository } from 'typeorm';

import { DocumentSequence, Invoice, InvoiceItem } from '../../domain/entity';
import { InvoiceKind, InvoiceStatus } from '../../domain/enum';
import {
  InvoiceListFilter,
  InvoiceRepositoryPort,
  InvoiceSummary,
} from '../../domain/interface';

const ALIAS = 'invoice';
const OPEN_INVOICE = [InvoiceStatus.ISSUED, InvoiceStatus.PARTIALLY_PAID];
const OPEN_QUOTE = [
  InvoiceStatus.DRAFT,
  InvoiceStatus.SENT,
  InvoiceStatus.ACCEPTED,
];

@Injectable()
export class InvoiceRepository implements InvoiceRepositoryPort {
  private readonly scoped: TenantScopedRepository<Invoice>;

  constructor(
    @InjectRepository(Invoice) private readonly orm: Repository<Invoice>,
    @InjectRepository(InvoiceItem)
    private readonly items: Repository<InvoiceItem>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context, {
      ownerField: 'ownerUserId',
      section: AccessSection.INVOICES,
    });
  }

  async findPage(
    filter: InvoiceListFilter,
    page: PageRequest
  ): Promise<Page<Invoice>> {
    const query = this.scoped.scopedQuery(ALIAS);
    if (filter.kind)
      query.andWhere(`${ALIAS}.kind = :kind`, { kind: filter.kind });
    if (filter.status)
      query.andWhere(`${ALIAS}.status = :status`, { status: filter.status });
    if (filter.contactId)
      query.andWhere(`${ALIAS}.contactId = :contactId`, {
        contactId: filter.contactId,
      });
    if (filter.number)
      query.andWhere(`${ALIAS}.number = :number`, { number: filter.number });
    if (filter.issuedFrom)
      query.andWhere(`${ALIAS}.issueDate >= :from`, {
        from: filter.issuedFrom,
      });
    if (filter.issuedTo)
      query.andWhere(`${ALIAS}.issueDate <= :to`, { to: filter.issuedTo });
    if (filter.isOverdue) {
      query.andWhere(
        `${ALIAS}.status IN (:...open) AND ${ALIAS}.dueDate < :today`,
        {
          open: OPEN_INVOICE,
          today: filter.today,
        }
      );
    }
    const [items, total] = await query
      .orderBy(`${ALIAS}.issueDate`, 'DESC')
      .addOrderBy(`${ALIAS}.number`, 'DESC')
      .skip((page.page - 1) * page.limit)
      .take(page.limit)
      .getManyAndCount();
    return { items, total, page: page.page, limit: page.limit };
  }

  findById(id: string): Promise<Invoice | null> {
    return this.scoped.findById(id);
  }

  findByIds(ids: string[]): Promise<Invoice[]> {
    if (!ids.length) return Promise.resolve([]);
    return this.orm.find({
      where: { id: In(ids), tenantId: this.scoped.tenantId() },
    });
  }

  findItems(invoiceId: string): Promise<InvoiceItem[]> {
    return this.items.find({
      where: { invoiceId, tenantId: this.scoped.tenantId() },
      order: { position: 'ASC' },
    });
  }

  saveWithItems(
    invoice: Partial<Invoice>,
    items: Partial<InvoiceItem>[]
  ): Promise<Invoice> {
    const tenantId = this.scoped.tenantId();
    return this.orm.manager.transaction(async manager => {
      const values = { ...invoice, tenantId };
      if (!values.id) {
        values.number = await this.nextNumber(
          manager,
          tenantId,
          values.kind as InvoiceKind
        );
      }
      const saved = await manager.save(
        Invoice,
        manager.create(Invoice, values)
      );
      await manager.delete(InvoiceItem, { tenantId, invoiceId: saved.id });
      await manager.insert(
        InvoiceItem,
        items.map((item, index) => ({
          ...item,
          tenantId,
          invoiceId: saved.id,
          position: index + 1,
        }))
      );
      return saved;
    });
  }

  save(invoice: Invoice): Promise<Invoice> {
    return this.scoped.save(invoice);
  }

  async summarize(today: string, monthStart: Date): Promise<InvoiceSummary> {
    const row = await this.scoped
      .scopedQuery(ALIAS)
      .select(
        `COALESCE(SUM(${ALIAS}.total - ${ALIAS}.paidTotal) FILTER (WHERE ${ALIAS}.status IN (:...open)), 0)`,
        'outstandingAmount'
      )
      .addSelect(
        `COALESCE(SUM(${ALIAS}.total - ${ALIAS}.paidTotal) FILTER (WHERE ${ALIAS}.status IN (:...open) AND ${ALIAS}.dueDate < :today), 0)`,
        'overdueAmount'
      )
      .addSelect(
        `COUNT(*) FILTER (WHERE ${ALIAS}.status IN (:...open) AND ${ALIAS}.dueDate < :today)`,
        'overdueCount'
      )
      .addSelect(
        `COUNT(*) FILTER (WHERE ${ALIAS}.kind = :quote AND ${ALIAS}.status IN (:...openQuote))`,
        'openQuoteCount'
      )
      .addSelect(
        `COALESCE(SUM(${ALIAS}.total) FILTER (WHERE ${ALIAS}.kind = :quote AND ${ALIAS}.status IN (:...openQuote)), 0)`,
        'openQuoteAmount'
      )
      .setParameters({
        open: OPEN_INVOICE,
        openQuote: OPEN_QUOTE,
        quote: InvoiceKind.QUOTE,
        today,
      })
      .getRawOne<Record<string, string>>();
    const received = await this.orm.manager
      .createQueryBuilder()
      .select(
        "COALESCE(SUM(CASE WHEN p.direction = 'receipt' THEN p.amount ELSE -p.amount END), 0)",
        'amount'
      )
      .from('payment', 'p')
      .where(
        'p.tenant_id = :tenantId AND p.paid_at >= :monthStart AND p.deleted_at IS NULL',
        {
          tenantId: this.scoped.tenantId(),
          monthStart,
        }
      )
      .getRawOne<{ amount: string }>();
    return {
      outstandingAmount: Number(row?.outstandingAmount ?? 0),
      overdueAmount: Number(row?.overdueAmount ?? 0),
      overdueCount: Number(row?.overdueCount ?? 0),
      receivedThisMonthAmount: Number(received?.amount ?? 0),
      openQuoteCount: Number(row?.openQuoteCount ?? 0),
      openQuoteAmount: Number(row?.openQuoteAmount ?? 0),
    };
  }

  findForContact(contactId: string, limit: number): Promise<Invoice[]> {
    return this.orm.find({
      where: {
        tenantId: this.scoped.tenantId(),
        contactId,
        kind: InvoiceKind.INVOICE,
      },
      order: { issueDate: 'ASC', number: 'ASC' },
      take: limit,
    });
  }

  async moveContact(fromId: string, toId: string): Promise<void> {
    const tenantId = this.scoped.tenantId();
    await this.orm.update({ tenantId, contactId: fromId }, { contactId: toId });
    await this.orm.update(
      { tenantId, serviceContactId: fromId },
      { serviceContactId: toId }
    );
  }

  /** Locks the sequence row, so two invoices never get the same number. */
  private async nextNumber(
    manager: EntityManager,
    tenantId: string,
    kind: InvoiceKind
  ): Promise<number> {
    await manager
      .createQueryBuilder()
      .insert()
      .into(DocumentSequence)
      .values({ tenantId, kind, lastNumber: 0 })
      .orIgnore()
      .execute();
    const sequence = await manager.findOne(DocumentSequence, {
      where: { tenantId, kind },
      lock: { mode: 'pessimistic_write' },
    });
    const next = (sequence?.lastNumber ?? 0) + 1;
    await manager.update(
      DocumentSequence,
      { tenantId, kind },
      { lastNumber: next }
    );
    return next;
  }
}
