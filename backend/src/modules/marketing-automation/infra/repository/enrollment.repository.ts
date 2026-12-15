import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, In, Repository } from 'typeorm';

import { SequenceEnrollment } from '../../domain/entity';
import { EnrollmentStatus, EnrollmentStopReason } from '../../domain/enum';
import {
  DueEnrollment,
  EnrollmentCounts,
  EnrollmentRepositoryPort,
} from '../../domain/interface';

@Injectable()
export class EnrollmentRepository implements EnrollmentRepositoryPort {
  private readonly scoped: TenantScopedRepository<SequenceEnrollment>;

  constructor(
    @InjectRepository(SequenceEnrollment) orm: Repository<SequenceEnrollment>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findPage(
    sequenceId: string,
    page: PageRequest
  ): Promise<Page<SequenceEnrollment>> {
    return this.scoped.findPage({ sequenceId }, page);
  }

  findById(id: string): Promise<SequenceEnrollment | null> {
    return this.scoped.findById(id);
  }

  async findActiveContactIds(
    sequenceId: string,
    contactIds: string[]
  ): Promise<string[]> {
    if (!contactIds.length) return [];
    const rows = await this.scoped.orm.find({
      select: { contactId: true },
      where: this.scoped.scopedWhere({
        sequenceId,
        contactId: In(contactIds),
        status: EnrollmentStatus.ACTIVE,
      }),
    });
    return rows.map(row => row.contactId);
  }

  async createMany(rows: Partial<SequenceEnrollment>[]): Promise<number> {
    if (!rows.length) return 0;
    const tenantId = this.scoped.tenantId();
    const entities = rows.map(row =>
      this.scoped.orm.create({
        ...row,
        tenantId,
      } as DeepPartial<SequenceEnrollment>)
    );
    await this.scoped.orm.save(entities);
    return entities.length;
  }

  save(row: SequenceEnrollment): Promise<SequenceEnrollment> {
    return this.scoped.save(row);
  }

  async stopActive(
    filter: { contactId?: string; sequenceIds?: string[]; sequenceId?: string },
    reason: EnrollmentStopReason
  ): Promise<number> {
    if (filter.sequenceIds && !filter.sequenceIds.length) return 0;
    const query = this.scoped
      .scopedUpdate()
      .set({
        status: EnrollmentStatus.STOPPED,
        stopReason: reason,
        nextRunAt: null,
      })
      .andWhere('status = :active', { active: EnrollmentStatus.ACTIVE });
    if (filter.contactId) {
      query.andWhere('contact_id = :contactId', {
        contactId: filter.contactId,
      });
    }
    if (filter.sequenceId) {
      query.andWhere('sequence_id = :sequenceId', {
        sequenceId: filter.sequenceId,
      });
    }
    if (filter.sequenceIds) {
      query.andWhere('sequence_id IN (:...sequenceIds)', {
        sequenceIds: filter.sequenceIds,
      });
    }
    const result = await query.execute();
    return result.affected ?? 0;
  }

  async countBySequence(): Promise<EnrollmentCounts[]> {
    const rows = await this.scoped
      .scopedQuery('enrollment')
      .select('enrollment.sequenceId', 'sequenceId')
      .addSelect('enrollment.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('enrollment.sequenceId')
      .addGroupBy('enrollment.status')
      .getRawMany<{
        sequenceId: string;
        status: EnrollmentStatus;
        count: string;
      }>();
    return rows.map(row => ({ ...row, count: Number(row.count) }));
  }

  /** Cross-tenant on purpose: the worker then runs each row as its tenant. */
  async findDue(limit: number): Promise<DueEnrollment[]> {
    const rows: { id: string; tenant_id: string }[] =
      await this.scoped.orm.query(
        `SELECT id, tenant_id FROM sequence_enrollment
       WHERE status = $1 AND deleted_at IS NULL AND next_run_at <= now()
       ORDER BY next_run_at LIMIT $2`,
        [EnrollmentStatus.ACTIVE, limit]
      );
    return rows.map(row => ({ id: row.id, tenantId: row.tenant_id }));
  }
}
