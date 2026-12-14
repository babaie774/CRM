import { AuditAction } from '@modules/base/audit/domain/enum';
import {
  AUDIT_RECORDED_EVENT,
  AuditRecordedEvent,
} from '@modules/base/audit/domain/event';
import { PackageKey } from '@modules/base/auth/domain/enum';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import {
  DEAL_ENTITY,
  DEAL_STATUS_FIELD,
  PAYMENT_ENTITY,
} from '../../domain/constant';

import { CommissionService } from './commission.service';
import { LoyaltyService } from './loyalty.service';
import { UpsellService } from './upsell.service';

/**
 * A deal changed status: the owner's commission (25.06). A payment was
 * saved or removed: loyalty points (25.23), and upsell offers for the
 * invoices it paid (25.07). Failures are logged and never
 * block the change that caused them.
 */
@Injectable()
export class SalesGrowthListener {
  private readonly logger = new Logger(SalesGrowthListener.name);

  constructor(
    private readonly commissions: CommissionService,
    private readonly loyalty: LoyaltyService,
    private readonly upsell: UpsellService,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    private readonly context: RequestContextService
  ) {}

  @OnEvent(AUDIT_RECORDED_EVENT, { async: true, promisify: true })
  async onRecordChanged(change: AuditRecordedEvent): Promise<void> {
    const work = this.workFor(change);
    if (!work) return;
    try {
      const access = await this.tenants.findAccessById(change.tenantId);
      if (!access?.packages.includes(PackageKey.MARKETING)) return;
      await this.context.runAsTenantSystem(change.tenantId, work);
    } catch (error: unknown) {
      this.logger.error(
        `Sales growth step failed for ${change.entityType} ${change.entityId}`,
        error instanceof Error ? error.stack : String(error)
      );
    }
  }

  private workFor(change: AuditRecordedEvent): (() => Promise<boolean>) | null {
    const id = change.entityId;
    if (
      change.entityType === DEAL_ENTITY &&
      change.action === AuditAction.UPDATE &&
      change.changedFields?.includes(DEAL_STATUS_FIELD)
    ) {
      return () => this.commissions.onDealWon(id);
    }
    if (change.entityType !== PAYMENT_ENTITY) return null;
    if (change.action === AuditAction.CREATE) {
      return async () => {
        const hasEarned = await this.loyalty.onPaymentSaved(id);
        const hasOffered = await this.upsell.onPaymentSaved(id);
        return hasEarned || hasOffered;
      };
    }
    if (change.action === AuditAction.DELETE) {
      return () => this.loyalty.onPaymentRemoved(id);
    }
    return null;
  }
}
