import { ApiProperty } from '@nestjs/swagger';

import {
  CommissionEntry,
  DiscountCode,
  LoyaltyEntry,
  SalesGrowthSettings,
} from '../../domain/entity';
import {
  CommissionRole,
  CommissionStatus,
  DiscountKind,
  DiscountStatus,
  LoyaltyReason,
} from '../../domain/enum';
import { LoyaltyTier } from '../../domain/interface';

export class LoyaltyTierResponseDto {
  @ApiProperty() name!: string;
  @ApiProperty() minPoints!: number;
}

export class GrowthSettingsResponseDto {
  @ApiProperty({ nullable: true }) approvalPercent!: number | null;
  @ApiProperty({ nullable: true }) approvalAmount!: number | null;
  @ApiProperty() ownerPercent!: number;
  @ApiProperty() assistPercent!: number;
  @ApiProperty() referrerPercent!: number;
  @ApiProperty({ nullable: true }) rialsPerPoint!: number | null;
  @ApiProperty({ type: [LoyaltyTierResponseDto] })
  loyaltyTiers!: LoyaltyTier[];

  static fromEntity(
    row: SalesGrowthSettings | null
  ): GrowthSettingsResponseDto {
    return {
      approvalPercent: row?.approvalPercent ?? null,
      approvalAmount: row?.approvalAmount ?? null,
      ownerPercent: row?.ownerPercent ?? 0,
      assistPercent: row?.assistPercent ?? 0,
      referrerPercent: row?.referrerPercent ?? 0,
      rialsPerPoint: row?.rialsPerPoint ?? null,
      loyaltyTiers: row?.loyaltyTiers ?? [],
    };
  }
}

export class DiscountCodeResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() code!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ enum: DiscountKind }) kind!: DiscountKind;
  @ApiProperty() value!: number;
  @ApiProperty({ nullable: true }) startsOn!: string | null;
  @ApiProperty({ nullable: true }) endsOn!: string | null;
  @ApiProperty({ nullable: true }) maxUses!: number | null;
  @ApiProperty() usedCount!: number;
  @ApiProperty({ nullable: true }) minAmount!: number | null;
  @ApiProperty({ type: [String] }) contactIds!: string[];
  @ApiProperty({ enum: DiscountStatus }) status!: DiscountStatus;
  @ApiProperty() createdByUserId!: string;
  @ApiProperty({ nullable: true }) createdByName!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(
    row: DiscountCode,
    createdByName: string | null
  ): DiscountCodeResponseDto {
    return {
      id: row.id,
      code: row.code,
      name: row.name,
      kind: row.kind,
      value: row.value,
      startsOn: row.startsOn,
      endsOn: row.endsOn,
      maxUses: row.maxUses,
      usedCount: row.usedCount,
      minAmount: row.minAmount,
      contactIds: row.contactIds,
      status: row.status,
      createdByUserId: row.createdByUserId,
      createdByName,
      createdAt: row.createdAt.toISOString(),
    };
  }
}

export class DiscountCheckResponseDto {
  @ApiProperty() codeId!: string;
  @ApiProperty() code!: string;
  @ApiProperty({ description: 'Rials off.' }) discount!: number;
  @ApiProperty({ description: 'Rials left to pay.' }) payable!: number;
}

export class CommissionResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() dealId!: string;
  @ApiProperty() dealTitle!: string;
  @ApiProperty({ enum: CommissionRole }) role!: CommissionRole;
  @ApiProperty({ nullable: true }) userId!: string | null;
  @ApiProperty({ nullable: true }) userName!: string | null;
  @ApiProperty({ nullable: true }) referrerName!: string | null;
  @ApiProperty() percent!: number;
  @ApiProperty() baseAmount!: number;
  @ApiProperty() amount!: number;
  @ApiProperty({ enum: CommissionStatus }) status!: CommissionStatus;
  @ApiProperty({ nullable: true }) paidAt!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(
    row: CommissionEntry,
    userName: string | null
  ): CommissionResponseDto {
    return {
      id: row.id,
      dealId: row.dealId,
      dealTitle: row.dealTitle,
      role: row.role,
      userId: row.userId,
      userName,
      referrerName: row.referrerName,
      percent: row.percent,
      baseAmount: row.baseAmount,
      amount: row.amount,
      status: row.status,
      paidAt: row.paidAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
    };
  }
}

export class LoyaltyEntryResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() points!: number;
  @ApiProperty({ enum: LoyaltyReason }) reason!: LoyaltyReason;
  @ApiProperty({ nullable: true }) note!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(row: LoyaltyEntry): LoyaltyEntryResponseDto {
    return {
      id: row.id,
      points: row.points,
      reason: row.reason,
      note: row.note,
      createdAt: row.createdAt.toISOString(),
    };
  }
}

export class LoyaltyAccountResponseDto {
  @ApiProperty() contactId!: string;
  @ApiProperty() isEnabled!: boolean;
  @ApiProperty() points!: number;
  @ApiProperty({ nullable: true }) tier!: string | null;
  @ApiProperty({ nullable: true, type: LoyaltyTierResponseDto })
  nextTier!: LoyaltyTier | null;
  @ApiProperty({ type: [LoyaltyEntryResponseDto] })
  history!: LoyaltyEntryResponseDto[];
}

export class LoyaltyTopResponseDto {
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty() points!: number;
  @ApiProperty({ nullable: true }) tier!: string | null;
}
