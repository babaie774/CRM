import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { FinanceSettings } from '../../domain/entity';
import {
  FinanceSettingsRepositoryPort,
  TaxBridgeEndpoint,
} from '../../domain/interface';

@Injectable()
export class FinanceSettingsRepository implements FinanceSettingsRepositoryPort {
  private readonly scoped: TenantScopedRepository<FinanceSettings>;

  constructor(
    @InjectRepository(FinanceSettings)
    private readonly orm: Repository<FinanceSettings>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  find(): Promise<FinanceSettings | null> {
    return this.orm.findOne({ where: this.scoped.scopedWhere() });
  }

  async findTaxEndpoint(): Promise<TaxBridgeEndpoint | null> {
    const row = await this.scoped
      .scopedQuery('settings')
      .addSelect('settings.taxBridgeToken')
      .getOne();
    return row?.taxBridgeUrl
      ? { baseUrl: row.taxBridgeUrl, token: row.taxBridgeToken }
      : null;
  }

  async save(values: Partial<FinanceSettings>): Promise<FinanceSettings> {
    const current = await this.find();
    if (!current) return this.scoped.create(values);
    await this.orm.update(
      this.scoped.scopedWhere({ id: current.id }),
      values as never
    );
    return (await this.find()) as FinanceSettings;
  }

  async nextTaxSerial(): Promise<number> {
    const current = await this.find();
    if (!current) await this.scoped.create({});
    const rows = await this.orm.query<{ tax_serial: string }[]>(
      `WITH taken AS (
         UPDATE finance_settings SET tax_serial = tax_serial + 1
          WHERE tenant_id = $1 AND deleted_at IS NULL RETURNING tax_serial
       ) SELECT tax_serial FROM taken`,
      [this.scoped.tenantId()]
    );
    return Number(rows[0]?.tax_serial ?? 0);
  }
}
