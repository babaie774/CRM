import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import { PaymentDirection } from '@modules/invoice/domain/enum';

import { Inject, Injectable } from '@nestjs/common';

import {
  LOYALTY_HISTORY_SIZE,
  LOYALTY_TOP_SIZE,
  SALES_GROWTH_MESSAGES,
} from '../../domain/constant';
import { LoyaltyReason } from '../../domain/enum';
import {
  GROWTH_QUERY_REPOSITORY_TOKEN,
  GrowthQueryRepositoryPort,
  LOYALTY_REPOSITORY_TOKEN,
  LoyaltyRepositoryPort,
  SALES_GROWTH_SETTINGS_REPOSITORY_TOKEN,
  SalesGrowthSettingsRepositoryPort,
} from '../../domain/interface';
import { pointsFor, tierFor } from '../../domain/util';
import {
  AdjustLoyaltyRequestDto,
  LoyaltyAccountResponseDto,
  LoyaltyEntryResponseDto,
  LoyaltyTopResponseDto,
} from '../dto';

/** Loyalty points and tiers of customers (25.23). */
@Injectable()
export class LoyaltyService {
  constructor(
    @Inject(LOYALTY_REPOSITORY_TOKEN)
    private readonly loyalty: LoyaltyRepositoryPort,
    @Inject(SALES_GROWTH_SETTINGS_REPOSITORY_TOKEN)
    private readonly settings: SalesGrowthSettingsRepositoryPort,
    @Inject(GROWTH_QUERY_REPOSITORY_TOKEN)
    private readonly queries: GrowthQueryRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    private readonly context: RequestContextService
  ) {}

  async account(contactId: string): Promise<LoyaltyAccountResponseDto> {
    if (!(await this.contacts.exists(contactId))) {
      throw AppException.notFound(SALES_GROWTH_MESSAGES.CONTACT_NOT_FOUND);
    }
    const [settings, points, history] = await Promise.all([
      this.settings.find(),
      this.loyalty.balance(contactId),
      this.loyalty.history(contactId, LOYALTY_HISTORY_SIZE),
    ]);
    const tiers = settings?.loyaltyTiers ?? [];
    return {
      contactId,
      isEnabled: !!settings?.rialsPerPoint,
      points,
      tier: tierFor(points, tiers)?.name ?? null,
      nextTier: tiers.find(tier => tier.minPoints > points) ?? null,
      history: history.map(row => LoyaltyEntryResponseDto.fromEntity(row)),
    };
  }

  async adjust(
    contactId: string,
    input: AdjustLoyaltyRequestDto
  ): Promise<LoyaltyAccountResponseDto> {
    const settings = await this.settings.find();
    if (!settings?.rialsPerPoint) {
      throw AppException.badRequest(SALES_GROWTH_MESSAGES.LOYALTY_OFF);
    }
    if (!(await this.contacts.exists(contactId))) {
      throw AppException.notFound(SALES_GROWTH_MESSAGES.CONTACT_NOT_FOUND);
    }
    await this.loyalty.add({
      contactId,
      points: input.points,
      reason: LoyaltyReason.MANUAL,
      note: input.note.trim(),
      createdByUserId: this.context.getUserId(),
    });
    return this.account(contactId);
  }

  async top(): Promise<LoyaltyTopResponseDto[]> {
    const [settings, rows] = await Promise.all([
      this.settings.find(),
      this.loyalty.top(LOYALTY_TOP_SIZE),
    ]);
    const names = await this.contacts.findNames(rows.map(row => row.contactId));
    return rows.map(row => ({
      contactId: row.contactId,
      contactName: names.get(row.contactId) ?? null,
      points: row.points,
      tier: tierFor(row.points, settings?.loyaltyTiers ?? [])?.name ?? null,
    }));
  }

  /** A receipt earns points, a refund takes them back; each payment counts once. */
  async onPaymentSaved(paymentId: string): Promise<boolean> {
    const settings = await this.settings.find();
    const payment = await this.queries.findPayment(paymentId);
    if (!payment) return false;
    const points = pointsFor(payment.amount, settings?.rialsPerPoint ?? null);
    if (!points) return false;
    const isRefund = payment.direction === PaymentDirection.REFUND;
    return this.loyalty.add({
      contactId: payment.contactId,
      points: isRefund ? -points : points,
      reason: isRefund ? LoyaltyReason.REFUND : LoyaltyReason.PAYMENT,
      paymentId,
    });
  }

  /** A deleted receipt takes back the points it earned. */
  async onPaymentRemoved(paymentId: string): Promise<boolean> {
    const earned = await this.loyalty.earnedForPayment(paymentId);
    if (!earned || earned.points <= 0) return false;
    return this.loyalty.add({
      contactId: earned.contactId,
      points: -earned.points,
      reason: LoyaltyReason.REFUND,
      paymentId,
    });
  }
}
