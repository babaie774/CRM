import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { Installment } from '../../domain/entity';
import { InstallmentRepositoryPort } from '../../domain/interface';

@Injectable()
export class InstallmentRepository implements InstallmentRepositoryPort {
  private readonly scoped: TenantScopedRepository<Installment>;

  constructor(
    @InjectRepository(Installment)
    private readonly orm: Repository<Installment>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findForInvoice(invoiceId: string): Promise<Installment[]> {
    return this.orm.find({
      where: this.scoped.scopedWhere({ invoiceId }),
      order: { dueDate: 'ASC' },
    });
  }

  replaceForInvoice(
    invoiceId: string,
    rows: Partial<Installment>[]
  ): Promise<Installment[]> {
    const tenantId = this.scoped.tenantId();
    return this.orm.manager.transaction(async manager => {
      await manager.softDelete(Installment, { tenantId, invoiceId });
      return manager.save(
        Installment,
        rows.map(row =>
          manager.create(Installment, { ...row, tenantId, invoiceId })
        )
      );
    });
  }

  async saveMany(rows: Installment[]): Promise<void> {
    const tenantId = this.scoped.tenantId();
    await this.orm.save(rows.filter(row => row.tenantId === tenantId));
  }

  findDueForReminder(
    dueOnOrBefore: string,
    limit: number
  ): Promise<Installment[]> {
    return this.orm
      .createQueryBuilder('installment')
      .where('installment.reminderSentAt IS NULL')
      .andWhere('installment.dueDate <= :due', { due: dueOnOrBefore })
      .andWhere('installment.paidAmount < installment.amount')
      .orderBy('installment.dueDate', 'ASC')
      .take(limit)
      .getMany();
  }

  async markReminderSent(ids: string[], at: Date): Promise<void> {
    if (ids.length)
      await this.orm.update({ id: In(ids) }, { reminderSentAt: at });
  }
}
