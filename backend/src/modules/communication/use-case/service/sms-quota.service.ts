import { jalaliMonthStart } from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { COMMUNICATION_MESSAGES } from '../../domain/constant';
import {
  MESSAGE_LOG_REPOSITORY_TOKEN,
  MessageLogRepositoryPort,
} from '../../domain/interface';

/** The SMS limit of the tenant plan, counted per Jalali month (16.12). */
@Injectable()
export class SmsQuotaService {
  constructor(
    @Inject(MESSAGE_LOG_REPOSITORY_TOKEN)
    private readonly logs: MessageLogRepositoryPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    private readonly context: RequestContextService
  ) {}

  async ensureRoom(count: number): Promise<void> {
    const tenant = await this.tenants.findAccessById(
      this.context.getTenantId()
    );
    if (!tenant) return;
    const used = await this.logs.countSmsSince(jalaliMonthStart(new Date()));
    if (used + count > tenant.maxSmsPerMonth) {
      throw AppException.badRequest(COMMUNICATION_MESSAGES.SMS_LIMIT_REACHED);
    }
  }
}
