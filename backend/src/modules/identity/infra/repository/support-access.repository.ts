import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, In, Repository } from 'typeorm';

import { SupportAccess } from '../../domain/entity';
import { SupportAccessStatus } from '../../domain/enum';
import {
  SupportAccessFilter,
  SupportAccessRepositoryPort,
} from '../../domain/interface';

/** Platform table: every query names the tenant or the staff member itself. */
@Injectable()
export class SupportAccessRepository implements SupportAccessRepositoryPort {
  constructor(
    @InjectRepository(SupportAccess)
    private readonly orm: Repository<SupportAccess>
  ) {}

  findById(id: string): Promise<SupportAccess | null> {
    return this.orm.findOne({ where: { id } });
  }

  async findPage(
    filter: SupportAccessFilter,
    page: PageRequest
  ): Promise<Page<SupportAccess>> {
    const where: FindOptionsWhere<SupportAccess> = {};
    if (filter.tenantId) where.tenantId = filter.tenantId;
    if (filter.staffId) where.staffId = filter.staffId;
    if (filter.status) where.status = filter.status;
    const [items, total] = await this.orm.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page.page - 1) * page.limit,
      take: page.limit,
    });
    return { items, total, page: page.page, limit: page.limit };
  }

  async findOpen(
    staffId: string,
    tenantId: string
  ): Promise<SupportAccess | null> {
    const rows = await this.orm.find({
      where: {
        staffId,
        tenantId,
        status: In([SupportAccessStatus.PENDING, SupportAccessStatus.APPROVED]),
      },
      order: { createdAt: 'DESC' },
    });
    const now = Date.now();
    return (
      rows.find(row => !row.expiresAt || row.expiresAt.getTime() > now) ?? null
    );
  }

  save(values: Partial<SupportAccess>): Promise<SupportAccess> {
    return this.orm.save(this.orm.create(values));
  }
}
