import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, FindOptionsWhere, In, Repository } from 'typeorm';

import { Invoice, Payment, PaymentAllocation } from '../../domain/entity';
import { InvoiceStatus } from '../../domain/enum';
import { AllocationInput, PaymentRepositoryPort } from '../../domain/interface';
import { paymentStatus } from '../../domain/util';

@Injectable()
export class PaymentRepository implements PaymentRepositoryPort {
  private readonly scoped: TenantScopedRepository<Payment>;

  constructor(
    @InjectRepository(Payment) private readonly orm: Repository<Payment>,
    @InjectRepository(PaymentAllocation)
    private readonly allocations: Repository<PaymentAllocation>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findPage(
    contactId: string | undefined,
    page: PageRequest
  ): Promise<Page<Payment>> {
    const where: FindOptionsWhere<Payment> = contactId ? { contactId } : {};
    return this.scoped.findPage(where, page, { paidAt: 'DESC' });
  }

  findById(id: string): Promise<Payment | null> {
    return this.scoped.findById(id);
  }

  findForContact(contactId: string, limit: number): Promise<Payment[]> {
    return this.orm.find({
      where: this.scoped.scopedWhere({ contactId }),
      order: { paidAt: 'ASC' },
      take: limit,
    });
  }

  findAllocationsForInvoice(invoiceId: string): Promise<PaymentAllocation[]> {
    return this.allocations.find({
      where: { tenantId: this.scoped.tenantId(), invoiceId },
      order: { createdAt: 'ASC' },
    });
  }

  findByIds(ids: string[]): Promise<Payment[]> {
    if (!ids.length) return Promise.resolve([]);
    return this.orm.find({ where: this.scoped.scopedWhere({ id: In(ids) }) });
  }

  createWithAllocations(
    payment: Partial<Payment>,
    allocations: AllocationInput[]
  ): Promise<Payment> {
    const tenantId = this.scoped.tenantId();
    return this.orm.manager.transaction(async manager => {
      const allocatedAmount = allocations.reduce(
        (sum, item) => sum + item.amount,
        0
      );
      const saved = await manager.save(
        Payment,
        manager.create(Payment, { ...payment, tenantId, allocatedAmount })
      );
      if (allocations.length) {
        await manager.insert(
          PaymentAllocation,
          allocations.map(item => ({
            tenantId,
            paymentId: saved.id,
            invoiceId: item.invoiceId,
            amount: item.amount,
          }))
        );
        await this.refreshInvoices(
          manager,
          tenantId,
          allocations.map(item => item.invoiceId)
        );
      }
      return saved;
    });
  }

  removeWithAllocations(paymentId: string): Promise<string[]> {
    const tenantId = this.scoped.tenantId();
    return this.orm.manager.transaction(async manager => {
      const rows = await manager.find(PaymentAllocation, {
        where: { tenantId, paymentId },
      });
      const invoiceIds = rows.map(row => row.invoiceId);
      await manager.softDelete(PaymentAllocation, { tenantId, paymentId });
      await manager.softDelete(Payment, { tenantId, id: paymentId });
      await this.refreshInvoices(manager, tenantId, invoiceIds);
      return invoiceIds;
    });
  }

  moveContact(fromId: string, toId: string): Promise<void> {
    return this.scoped.moveContact(fromId, toId);
  }

  /** Recomputes paid total and status of the invoices from their allocations. */
  private async refreshInvoices(
    manager: EntityManager,
    tenantId: string,
    invoiceIds: string[]
  ): Promise<void> {
    const ids = Array.from(new Set(invoiceIds));
    if (!ids.length) return;
    const invoices = await manager.find(Invoice, {
      where: { tenantId, id: In(ids) },
      lock: { mode: 'pessimistic_write' },
    });
    const sums = await manager
      .createQueryBuilder(PaymentAllocation, 'allocation')
      .select('allocation.invoiceId', 'invoiceId')
      .addSelect('COALESCE(SUM(allocation.amount), 0)', 'paid')
      .where(
        'allocation.tenantId = :tenantId AND allocation.invoiceId IN (:...ids)',
        { tenantId, ids }
      )
      .groupBy('allocation.invoiceId')
      .getRawMany<{ invoiceId: string; paid: string }>();
    const paidById = new Map(
      sums.map(row => [row.invoiceId, Number(row.paid)])
    );
    for (const invoice of invoices) {
      invoice.paidTotal = paidById.get(invoice.id) ?? 0;
      if (invoice.status !== InvoiceStatus.CANCELLED) {
        invoice.status = paymentStatus(invoice.total, invoice.paidTotal);
      }
    }
    await manager.save(Invoice, invoices);
  }
}
