import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';

import { LeadFormSubmission } from '../../domain/entity';
import { FormSubmissionStatus } from '../../domain/enum';
import {
  LeadFormStats,
  LeadFormSubmissionRepositoryPort,
} from '../../domain/interface';

const ALIAS = 'submission';

@Injectable()
export class LeadFormSubmissionRepository implements LeadFormSubmissionRepositoryPort {
  private readonly scoped: TenantScopedRepository<LeadFormSubmission>;

  constructor(
    @InjectRepository(LeadFormSubmission) orm: Repository<LeadFormSubmission>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  async add(values: Partial<LeadFormSubmission>): Promise<void> {
    await this.scoped.create(values);
  }

  countSince(formId: string, ipHash: string, since: Date): Promise<number> {
    return this.scoped.orm.count({
      where: this.scoped.scopedWhere({
        formId,
        ipHash,
        createdAt: MoreThan(since),
      }),
    });
  }

  async statsSince(formIds: string[], since: Date): Promise<LeadFormStats[]> {
    if (!formIds.length) return [];
    return this.scoped
      .scopedQuery(ALIAS)
      .select(`${ALIAS}.form_id`, 'formId')
      .addSelect(
        `COUNT(*) FILTER (WHERE ${ALIAS}.status = :accepted)::int`,
        'accepted'
      )
      .addSelect(
        `COUNT(*) FILTER (WHERE ${ALIAS}.status <> :accepted)::int`,
        'rejected'
      )
      .andWhere(`${ALIAS}.form_id IN (:...formIds)`, { formIds })
      .andWhere(`${ALIAS}.created_at > :since`, { since })
      .setParameter('accepted', FormSubmissionStatus.ACCEPTED)
      .groupBy(`${ALIAS}.form_id`)
      .getRawMany<LeadFormStats>();
  }
}
