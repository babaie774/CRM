import { AutomationHandler } from '@modules/automation/domain/interface';
import {
  AUTOMATION_HANDLER_REGISTRY_PORT,
  AutomationHandlerRegistryPort,
} from '@modules/automation/use-case/port';
import { PackageKey } from '@modules/base/auth/domain/enum';

import { Inject, Injectable, OnModuleInit } from '@nestjs/common';

import {
  ACCOUNTING_PULL_HANDLER,
  ACCOUNTING_PUSH_HANDLER,
} from '../../domain/constant';

import { AccountingPushService } from './accounting-push.service';
import { AccountingSettlementService } from './accounting-settlement.service';

/** Sends one invoice or receipt; runs in the worker with retries (26.06). */
@Injectable()
export class AccountingPushHandler implements AutomationHandler, OnModuleInit {
  readonly key = ACCOUNTING_PUSH_HANDLER;
  readonly packageKey = PackageKey.CORE;

  constructor(
    @Inject(AUTOMATION_HANDLER_REGISTRY_PORT)
    private readonly registry: AutomationHandlerRegistryPort,
    private readonly push: AccountingPushService
  ) {}

  onModuleInit(): void {
    this.registry.register(this);
  }

  run(payload: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.push.push(String(payload.recordType), String(payload.recordId));
  }
}

/** Pulls new settlements of the tenant's API connection (26.04). */
@Injectable()
export class AccountingPullHandler implements AutomationHandler, OnModuleInit {
  readonly key = ACCOUNTING_PULL_HANDLER;
  readonly packageKey = PackageKey.CORE;

  constructor(
    @Inject(AUTOMATION_HANDLER_REGISTRY_PORT)
    private readonly registry: AutomationHandlerRegistryPort,
    private readonly settlements: AccountingSettlementService
  ) {}

  onModuleInit(): void {
    this.registry.register(this);
  }

  run(): Promise<Record<string, unknown>> {
    return this.settlements.pull();
  }
}
