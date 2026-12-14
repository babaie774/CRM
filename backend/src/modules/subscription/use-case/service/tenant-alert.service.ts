import { RoleType } from '@modules/base/auth/domain/enum';
import { SYSTEM_ACTOR_ID } from '@modules/base/request-context/domain/constant';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  PLATFORM_SMS_PORT,
  PlatformSmsPort,
} from '@modules/communication/use-case/port';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';
import {
  TENANT_ADMIN_PORT,
  TenantAdminPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';

export interface TenantAlert {
  /** Sent to the tenant's contact phone when given. */
  sms?: string;
  title: string;
  body?: string;
  link?: string;
}

/** Tells a tenant's owners and managers, by panel notification and SMS. */
@Injectable()
export class TenantAlertService {
  private readonly logger = new Logger(TenantAlertService.name);

  constructor(
    @Inject(TENANT_ADMIN_PORT) private readonly tenants: TenantAdminPort,
    @Inject(PLATFORM_SMS_PORT) private readonly sms: PlatformSmsPort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly context: RequestContextService
  ) {}

  async alert(tenantId: string, alert: TenantAlert): Promise<void> {
    try {
      const tenant = await this.tenants.findSummary(tenantId);
      if (alert.sms && tenant?.contactPhone) {
        await this.sms.send(tenant.contactPhone, alert.sms);
      }
      await this.context.runAs(
        {
          userId: SYSTEM_ACTOR_ID,
          tenantId,
          role: RoleType.OWNER,
          packages: [],
        },
        async () => {
          await this.notifier.notify({
            userIds: await this.users.findManagerIds(),
            title: alert.title,
            body: alert.body,
            link: alert.link,
          });
        }
      );
    } catch (error) {
      this.logger.error(
        `Alert to tenant ${tenantId} failed`,
        error instanceof Error ? error.stack : String(error)
      );
    }
  }
}
