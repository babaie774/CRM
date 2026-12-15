import { TenantStorePort } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';

import {
  ALERT_COOLDOWN_HOURS,
  ALERT_WINDOW_HOURS,
  FAILING_MIN_COUNT,
  HEALTH_WINDOW_HOURS,
  HOUR_MS,
  SERVICE_HEALTH_LINK,
  SERVICE_HEALTH_MESSAGES as M,
  SERVICE_NAMES,
} from '../../domain/constant';
import { ServiceAlert } from '../../domain/entity';
import {
  FailingService,
  SERVICE_HEALTH_REPOSITORY_TOKEN,
  SERVICE_HEALTH_STORE_PORT,
  ServiceHealthRepositoryPort,
} from '../../domain/interface';
import { fillSlots, serviceState } from '../../domain/util';
import { ServiceHealthResponseDto } from '../dto';

const hoursAgo = (hours: number): Date =>
  new Date(Date.now() - hours * HOUR_MS);

/** The health of a business's outside services, and alerts on failure (16.10). */
@Injectable()
export class ServiceHealthService {
  private readonly logger = new Logger(ServiceHealthService.name);

  constructor(
    @Inject(SERVICE_HEALTH_REPOSITORY_TOKEN)
    private readonly health: ServiceHealthRepositoryPort,
    @Inject(SERVICE_HEALTH_STORE_PORT) private readonly store: TenantStorePort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly context: RequestContextService
  ) {}

  async status(): Promise<ServiceHealthResponseDto> {
    const counts = await this.health.counts(
      this.context.getTenantId(),
      hoursAgo(HEALTH_WINDOW_HOURS)
    );
    return {
      checkedAt: new Date(),
      windowHours: HEALTH_WINDOW_HOURS,
      services: counts.map(item => ({
        service: item.service,
        state: serviceState(item),
        total: item.total,
        failed: item.failed,
        lastError: item.lastError,
        lastFailedAt: item.lastFailedAt,
        lastOkAt: item.lastOkAt,
      })),
    };
  }

  /** Worker: tells each business's managers about a service failing this hour. */
  async alertFailing(): Promise<number> {
    const failing = await this.health.failing(
      hoursAgo(ALERT_WINDOW_HOURS),
      FAILING_MIN_COUNT
    );
    let sent = 0;
    for (const item of failing) {
      try {
        const isSent = await this.context.runAsTenantSystem(item.tenantId, () =>
          this.alertOne(item)
        );
        if (isSent) sent += 1;
      } catch (error) {
        this.logger.warn(`Service alert failed: ${String(error)}`);
      }
    }
    return sent;
  }

  private async alertOne(item: FailingService): Promise<boolean> {
    const alerts = this.store.of(ServiceAlert);
    const last = await alerts.findOne({ service: item.service });
    if (last && last.alertedAt > hoursAgo(ALERT_COOLDOWN_HOURS)) return false;
    await this.notifier.notify({
      userIds: await this.users.findManagerIds(),
      title: fillSlots(M.ALERT_TITLE, { service: SERVICE_NAMES[item.service] }),
      body: fillSlots(M.ALERT_BODY, {
        count: String(item.failed),
        error: item.lastError ?? M.UNKNOWN_ERROR,
      }),
      link: SERVICE_HEALTH_LINK,
    });
    if (last) {
      last.alertedAt = new Date();
      await alerts.save(last);
    } else {
      await alerts.create({ service: item.service, alertedAt: new Date() });
    }
    return true;
  }
}
