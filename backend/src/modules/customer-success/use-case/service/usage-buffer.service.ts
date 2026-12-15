import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';

import { USAGE_FLUSH_MS } from '../../domain/constant';
import {
  USAGE_REPOSITORY_TOKEN,
  UsageHit,
  UsageRepositoryPort,
} from '../../domain/interface';

const ISO_DAY_LENGTH = 10;
const KEY_SEPARATOR = '|';

/**
 * Counts panel use in memory and writes it once a minute (29.05), so a
 * request never waits for the usage table.
 */
@Injectable()
export class UsageBufferService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(UsageBufferService.name);
  private hits = new Map<string, number>();
  private timer: NodeJS.Timeout | undefined;

  constructor(
    @Inject(USAGE_REPOSITORY_TOKEN) private readonly usage: UsageRepositoryPort
  ) {}

  onModuleInit(): void {
    this.timer = setInterval(() => {
      void this.flush();
    }, USAGE_FLUSH_MS);
    this.timer.unref();
  }

  async onModuleDestroy(): Promise<void> {
    if (this.timer) clearInterval(this.timer);
    await this.flush();
  }

  record(tenantId: string, userId: string, section: string): void {
    const day = new Date().toISOString().slice(0, ISO_DAY_LENGTH);
    const key = [tenantId, day, userId, section].join(KEY_SEPARATOR);
    this.hits.set(key, (this.hits.get(key) ?? 0) + 1);
  }

  async flush(): Promise<void> {
    if (!this.hits.size) return;
    const batch = this.hits;
    this.hits = new Map();
    const rows: UsageHit[] = [...batch].map(([key, requests]) => {
      const [tenantId = '', day = '', userId = '', section = ''] =
        key.split(KEY_SEPARATOR);
      return { tenantId, day, userId, section, requests };
    });
    try {
      await this.usage.addHits(rows);
    } catch (error) {
      this.logger.warn(`Usage write failed: ${String(error)}`);
    }
  }
}
