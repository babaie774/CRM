import { Inject, Injectable } from '@nestjs/common';

import {
  BACKUP_KEEP_DAYS,
  KEEP_DAYS_MAX,
  KEEP_DAYS_MIN,
  TRASH_KEEP_DAYS,
} from '../../domain/constant';
import { SecurityPolicy } from '../../domain/entity';
import {
  SECURITY_POLICY_STORE_PORT,
  SecurityPolicyStorePort,
} from '../../domain/interface';
import {
  SaveSecurityPolicyRequestDto,
  SecurityPolicyResponseDto,
} from '../dto';
import { SecurityPolicyPort } from '../port';

/** The organization's sign-in rule and log keep periods (12.09, 12.11). */
@Injectable()
export class SecurityPolicyService implements SecurityPolicyPort {
  constructor(
    @Inject(SECURITY_POLICY_STORE_PORT)
    private readonly store: SecurityPolicyStorePort
  ) {}

  async find(): Promise<SecurityPolicyResponseDto> {
    const row = await this.store.of(SecurityPolicy).findOne({});
    return {
      requireTwoFactorForManagers: row?.requireTwoFactorForManagers ?? false,
      auditKeepDays: row?.auditKeepDays ?? null,
      messageKeepDays: row?.messageKeepDays ?? null,
      trashKeepDays: TRASH_KEEP_DAYS,
      backupKeepDays: BACKUP_KEEP_DAYS,
      keepDaysMin: KEEP_DAYS_MIN,
      keepDaysMax: KEEP_DAYS_MAX,
    };
  }

  async save(
    input: SaveSecurityPolicyRequestDto
  ): Promise<SecurityPolicyResponseDto> {
    const policies = this.store.of(SecurityPolicy);
    const values = {
      requireTwoFactorForManagers: input.requireTwoFactorForManagers,
      auditKeepDays: input.auditKeepDays ?? null,
      messageKeepDays: input.messageKeepDays ?? null,
    };
    const row = await policies.findOne({});
    if (row) await policies.save(Object.assign(row, values));
    else await policies.create(values);
    return this.find();
  }

  async isTwoFactorRequiredForManagers(): Promise<boolean> {
    return (await this.find()).requireTwoFactorForManagers;
  }
}
