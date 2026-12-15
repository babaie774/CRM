import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AuditLog } from '../../domain/entity';
import { AuditLogFilter, AuditLogRepositoryPort } from '../../domain/interface';

/** audit_log is written for platform and tenant events alike; callers pass the tenant filter. */
@Injectable()
export class AuditLogRepository implements AuditLogRepositoryPort {
  constructor(
    @InjectRepository(AuditLog) private readonly orm: Repository<AuditLog>
  ) {}

  async insertMany(rows: Partial<AuditLog>[]): Promise<void> {
    if (rows.length) await this.orm.insert(rows);
  }

  async findPage(
    where: AuditLogFilter,
    page: PageRequest
  ): Promise<Page<AuditLog>> {
    const [items, total] = await this.orm.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page.page - 1) * page.limit,
      take: page.limit,
    });
    return { items, total, page: page.page, limit: page.limit };
  }
}
