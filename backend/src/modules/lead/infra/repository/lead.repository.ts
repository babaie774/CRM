import { AccessSection } from '@modules/base/auth/domain/enum';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  FindOptionsWhere,
  In,
  IsNull,
  LessThan,
  Not,
  Repository,
} from 'typeorm';

import {
  LEAD_OPEN_STATUSES,
  LEAD_WAITING_STATUSES,
} from '../../domain/constant';
import { Lead } from '../../domain/entity';
import { LeadQuality, LeadStatus } from '../../domain/enum';
import {
  LeadCampaignCounts,
  LeadDetails,
  LeadListFilter,
  LeadReferrerCount,
  LeadRepositoryPort,
} from '../../domain/interface';

const ALIAS = 'lead';

@Injectable()
export class LeadRepository implements LeadRepositoryPort {
  private readonly scoped: TenantScopedRepository<Lead>;

  constructor(
    @InjectRepository(Lead) orm: Repository<Lead>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context, {
      ownerField: 'ownerUserId',
      section: AccessSection.LEADS,
    });
  }

  findPage(filter: LeadListFilter, page: PageRequest): Promise<Page<Lead>> {
    const where: FindOptionsWhere<Lead> = {};
    if (filter.status) where.status = filter.status as LeadStatus;
    if (filter.quality) where.quality = filter.quality as LeadQuality;
    if (filter.campaignId) where.campaignId = filter.campaignId;
    if (filter.contactId) where.contactId = filter.contactId;
    if (filter.source) where.source = filter.source;
    if (filter.ownerUserId) where.ownerUserId = filter.ownerUserId;
    if (filter.isUnassigned) where.ownerUserId = IsNull();
    return this.scoped.findPage(where, page, { createdAt: 'DESC' });
  }

  findById(id: string): Promise<Lead | null> {
    return this.scoped.findById(id);
  }

  findByIdTenantWide(id: string): Promise<Lead | null> {
    return this.scoped.orm.findOne({
      where: { id, tenantId: this.scoped.tenantId() },
    });
  }

  async hasEarlierLead(contactId: string): Promise<boolean> {
    return (
      (await this.scoped.orm.count({
        where: { contactId, tenantId: this.scoped.tenantId() },
      })) > 0
    );
  }

  create(values: Partial<Lead>): Promise<Lead> {
    return this.scoped.create(values);
  }

  save(lead: Lead): Promise<Lead> {
    return this.scoped.save(lead);
  }

  async setAutoScore(id: string, score: number): Promise<void> {
    await this.scoped.orm.update(
      { id, tenantId: this.scoped.tenantId() },
      { autoScore: score }
    );
  }

  async setCampaign(id: string, campaignId: string): Promise<void> {
    await this.scoped.orm.update(
      { id, tenantId: this.scoped.tenantId() },
      { campaignId }
    );
  }

  async fillDetails(id: string, details: LeadDetails): Promise<void> {
    const values = Object.fromEntries(
      Object.entries(details).filter(([, value]) => value)
    );
    if (!Object.keys(values).length) return;
    await this.scoped.orm.update(
      { id, tenantId: this.scoped.tenantId() },
      values
    );
  }

  async countOpenByOwners(userIds: string[]): Promise<Map<string, number>> {
    if (!userIds.length) return new Map();
    const rows = await this.scoped.orm
      .createQueryBuilder(ALIAS)
      .select(`${ALIAS}.owner_user_id`, 'ownerUserId')
      .addSelect('COUNT(*)::int', 'total')
      .where(`${ALIAS}.tenant_id = :tenantId`, {
        tenantId: this.scoped.tenantId(),
      })
      .andWhere(`${ALIAS}.owner_user_id IN (:...userIds)`, { userIds })
      .andWhere(`${ALIAS}.status IN (:...statuses)`, {
        statuses: LEAD_OPEN_STATUSES,
      })
      .groupBy(`${ALIAS}.owner_user_id`)
      .getRawMany<{ ownerUserId: string; total: number }>();
    return new Map(rows.map(row => [row.ownerUserId, row.total]));
  }

  async findOpenIdsByOwner(userId: string, limit: number): Promise<string[]> {
    const rows = await this.scoped.orm.find({
      select: { id: true },
      where: {
        tenantId: this.scoped.tenantId(),
        ownerUserId: userId,
        status: In(LEAD_OPEN_STATUSES),
      },
      take: limit,
    });
    return rows.map(row => row.id);
  }

  findWaitingAssignedBefore(before: Date, limit: number): Promise<Lead[]> {
    return this.scoped.orm.find({
      where: {
        tenantId: this.scoped.tenantId(),
        status: In(LEAD_WAITING_STATUSES),
        ownerUserId: Not(IsNull()),
        firstResponseAt: IsNull(),
        assignedAt: LessThan(before),
      },
      order: { assignedAt: 'ASC' },
      take: limit,
    });
  }

  findClosedBefore(
    statuses: LeadStatus[],
    before: Date,
    limit: number
  ): Promise<Lead[]> {
    return this.scoped.orm.find({
      where: {
        tenantId: this.scoped.tenantId(),
        status: In(statuses),
        closedAt: LessThan(before),
      },
      order: { closedAt: 'ASC' },
      take: limit,
    });
  }

  async countByCampaigns(campaignIds: string[]): Promise<LeadCampaignCounts[]> {
    if (!campaignIds.length) return [];
    return this.scoped.orm
      .createQueryBuilder(ALIAS)
      .select(`${ALIAS}.campaign_id`, 'campaignId')
      .addSelect('COUNT(*)::int', 'total')
      .addSelect(
        `COUNT(*) FILTER (WHERE ${ALIAS}.quality = :valid OR ${ALIAS}.status = :converted)::int`,
        'valid'
      )
      .addSelect(
        `COUNT(*) FILTER (WHERE ${ALIAS}.status = :converted)::int`,
        'converted'
      )
      .where(`${ALIAS}.tenant_id = :tenantId`, {
        tenantId: this.scoped.tenantId(),
      })
      .andWhere(`${ALIAS}.campaign_id IN (:...campaignIds)`, { campaignIds })
      .setParameters({
        valid: LeadQuality.VALID,
        converted: LeadStatus.CONVERTED,
      })
      .groupBy(`${ALIAS}.campaign_id`)
      .getRawMany<LeadCampaignCounts>();
  }

  countByReferrers(limit: number): Promise<LeadReferrerCount[]> {
    return this.scoped.orm
      .createQueryBuilder(ALIAS)
      .select(`${ALIAS}.referrer_contact_id`, 'referrerContactId')
      .addSelect('COUNT(*)::int', 'total')
      .addSelect(
        `COUNT(*) FILTER (WHERE ${ALIAS}.status = :converted)::int`,
        'converted'
      )
      .where(`${ALIAS}.tenant_id = :tenantId`, {
        tenantId: this.scoped.tenantId(),
      })
      .andWhere(`${ALIAS}.referrer_contact_id IS NOT NULL`)
      .setParameters({ converted: LeadStatus.CONVERTED })
      .groupBy(`${ALIAS}.referrer_contact_id`)
      .orderBy('total', 'DESC')
      .limit(limit)
      .getRawMany<LeadReferrerCount>();
  }

  moveContact(fromId: string, toId: string): Promise<void> {
    return this.scoped.moveContact(fromId, toId);
  }
}
