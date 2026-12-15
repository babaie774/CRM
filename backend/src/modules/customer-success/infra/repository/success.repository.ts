import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { SuccessFollowUp, SuccessOwner } from '../../domain/entity';
import { FollowUpStatus } from '../../domain/enum';
import { SuccessRepositoryPort } from '../../domain/interface';

@Injectable()
export class SuccessRepository implements SuccessRepositoryPort {
  constructor(
    @InjectRepository(SuccessFollowUp)
    private readonly followUps: Repository<SuccessFollowUp>,
    @InjectRepository(SuccessOwner)
    private readonly owners: Repository<SuccessOwner>
  ) {}

  async findOwner(tenantId: string): Promise<string | null> {
    const row = await this.owners.findOne({ where: { tenantId } });
    return row?.ownerUserId ?? null;
  }

  async saveOwner(tenantId: string, ownerUserId: string | null): Promise<void> {
    if (!ownerUserId) {
      await this.owners.delete({ tenantId });
      return;
    }
    await this.owners.save(this.owners.create({ tenantId, ownerUserId }));
  }

  async findFollowUps(
    status: FollowUpStatus | undefined,
    page: PageRequest
  ): Promise<Page<SuccessFollowUp>> {
    const [items, total] = await this.followUps.findAndCount({
      where: status ? { status } : {},
      order: { createdAt: 'DESC' },
      skip: (page.page - 1) * page.limit,
      take: page.limit,
    });
    return { items, total, page: page.page, limit: page.limit };
  }

  findFollowUp(id: string): Promise<SuccessFollowUp | null> {
    return this.followUps.findOne({ where: { id } });
  }

  async hasOpenFollowUp(tenantId: string): Promise<boolean> {
    return (
      (await this.followUps.count({
        where: { tenantId, status: FollowUpStatus.OPEN },
      })) > 0
    );
  }

  saveFollowUp(values: Partial<SuccessFollowUp>): Promise<SuccessFollowUp> {
    return this.followUps.save(this.followUps.create(values));
  }
}
