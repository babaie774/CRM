import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { DiscountCode, DiscountRedemption } from '../../domain/entity';
import { DiscountStatus } from '../../domain/enum';
import { DiscountCodeRepositoryPort } from '../../domain/interface';

@Injectable()
export class DiscountCodeRepository implements DiscountCodeRepositoryPort {
  private readonly codes: TenantScopedRepository<DiscountCode>;
  private readonly redemptions: TenantScopedRepository<DiscountRedemption>;

  constructor(
    @InjectRepository(DiscountCode) codeOrm: Repository<DiscountCode>,
    @InjectRepository(DiscountRedemption)
    redemptionOrm: Repository<DiscountRedemption>,
    context: RequestContextService
  ) {
    this.codes = new TenantScopedRepository(codeOrm, context);
    this.redemptions = new TenantScopedRepository(redemptionOrm, context);
  }

  findPage(
    filter: { status?: DiscountStatus },
    page: PageRequest
  ): Promise<Page<DiscountCode>> {
    return this.codes.findPage(
      filter.status ? { status: filter.status } : {},
      page
    );
  }

  findById(id: string): Promise<DiscountCode | null> {
    return this.codes.findById(id);
  }

  findByCode(code: string): Promise<DiscountCode | null> {
    return this.codes.orm.findOne({ where: this.codes.scopedWhere({ code }) });
  }

  create(values: Partial<DiscountCode>): Promise<DiscountCode> {
    return this.codes.create(values);
  }

  save(row: DiscountCode): Promise<DiscountCode> {
    return this.codes.save(row);
  }

  /** One statement, so two staff can never use the last slot together. */
  async takeUse(id: string): Promise<boolean> {
    const result = await this.codes
      .scopedUpdate()
      .set({ usedCount: () => 'used_count + 1' })
      .andWhere('id = :id', { id })
      .andWhere('(max_uses IS NULL OR used_count < max_uses)')
      .execute();
    return (result.affected ?? 0) > 0;
  }

  addRedemption(
    values: Partial<DiscountRedemption>
  ): Promise<DiscountRedemption> {
    return this.redemptions.create(values);
  }
}
