import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';

import { FinanceSettings, PayLink } from '../../domain/entity';
import { PayLinkStatus } from '../../domain/enum';
import { PublicPayLinkRepositoryPort } from '../../domain/interface';

/** Cross-tenant on purpose: a public page has only the link's token. */
@Injectable()
export class PublicPayLinkRepository implements PublicPayLinkRepositoryPort {
  constructor(
    @InjectRepository(PayLink) private readonly links: Repository<PayLink>,
    @InjectRepository(FinanceSettings)
    private readonly settings: Repository<FinanceSettings>
  ) {}

  findByToken(token: string): Promise<PayLink | null> {
    return this.links.findOne({ where: { token, deletedAt: IsNull() } });
  }

  findSettingsOf(tenantId: string): Promise<FinanceSettings | null> {
    return this.settings.findOne({ where: { tenantId, deletedAt: IsNull() } });
  }

  async markPaid(id: string, values: Partial<PayLink>): Promise<boolean> {
    const result = await this.links.update({ id, status: PayLinkStatus.OPEN }, {
      ...values,
      status: PayLinkStatus.PAID,
    } as never);
    return (result.affected ?? 0) > 0;
  }

  save(link: PayLink): Promise<PayLink> {
    return this.links.save(link);
  }
}
