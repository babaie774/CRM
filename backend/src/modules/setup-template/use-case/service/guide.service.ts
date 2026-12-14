import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import { GuideDismissal } from '../../domain/entity';
import { SETUP_STORE_PORT, SetupStorePort } from '../../domain/interface';

/** Short page guides each user can close (15.10). */
@Injectable()
export class GuideService {
  constructor(
    @Inject(SETUP_STORE_PORT) private readonly store: SetupStorePort,
    private readonly context: RequestContextService
  ) {}

  async dismissed(): Promise<string[]> {
    const rows = await this.rows().findAll({
      userId: this.context.getUserId(),
    });
    return rows.map(row => row.key);
  }

  async dismiss(key: string): Promise<void> {
    const userId = this.context.getUserId();
    if (await this.rows().findOne({ userId, key })) return;
    await this.rows().create({ userId, key });
  }

  /** Shows every guide again. */
  async reset(): Promise<void> {
    const rows = await this.rows().findAll({
      userId: this.context.getUserId(),
    });
    for (const row of rows) await this.rows().softDelete(row.id);
  }

  private rows() {
    return this.store.of(GuideDismissal);
  }
}
