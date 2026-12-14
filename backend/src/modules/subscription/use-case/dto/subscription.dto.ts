import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';
import { IndustryKey } from '@modules/base/setup/domain/interface';
import { EXAMPLE_TENANT_NAME } from '@modules/base/swagger/domain/constant';
import { TENANT_SLUG_PATTERN } from '@modules/tenant/domain/constant';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

import {
  CUSTOMER_SEARCH_MAX_LENGTH,
  INVOICE_NOTE_MAX_LENGTH,
  MAX_GRACE_DAYS,
  MAX_TRIAL_DAYS,
} from '../../domain/constant';
import {
  BillingPeriod,
  ChurnRisk,
  OnboardingStep,
  SubscriptionInvoiceStatus,
  SubscriptionPaymentMethod,
  SubscriptionStatus,
} from '../../domain/enum';

import { PlanResponseDto } from './subscription-plan.dto';

const PHONE_PATTERN = /^09\d{9}$/;
const NAME_MAX_LENGTH = 120;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 72;
const AUTHORITY_MAX_LENGTH = 64;
const STATUS_MAX_LENGTH = 10;

/** Statuses staff may set by hand; the rest follow payments and dates. */
export const STAFF_SETTABLE_STATUSES = [
  SubscriptionStatus.ACTIVE,
  SubscriptionStatus.SUSPENDED,
  SubscriptionStatus.CANCELLED,
];

export class CreateCustomerRequestDto {
  @ApiProperty({ example: EXAMPLE_TENANT_NAME })
  @IsString()
  @MaxLength(NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ example: 'navid' })
  @Matches(TENANT_SLUG_PATTERN)
  slug!: string;

  @ApiProperty({ example: '09121234567' })
  @Matches(PHONE_PATTERN)
  contactPhone!: string;

  @ApiProperty()
  @IsUUID()
  planId!: string;

  @ApiPropertyOptional({ description: 'Defaults to the plan trial days.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_TRIAL_DAYS)
  trialDays?: number;

  @ApiProperty()
  @IsString()
  @MaxLength(NAME_MAX_LENGTH)
  ownerFullName!: string;

  @ApiProperty({ example: '09121234567' })
  @Matches(PHONE_PATTERN)
  ownerPhone!: string;

  @ApiProperty({ minLength: PASSWORD_MIN_LENGTH })
  @IsString()
  @MinLength(PASSWORD_MIN_LENGTH)
  @MaxLength(PASSWORD_MAX_LENGTH)
  ownerPassword!: string;

  @ApiPropertyOptional({
    enum: IndustryKey,
    description:
      'Installs the ready-made setup of this business type for the new customer (29.04).',
  })
  @IsOptional()
  @IsEnum(IndustryKey)
  industry?: IndustryKey;

  @ApiPropertyOptional({ description: 'With the setup, add sample data.' })
  @IsOptional()
  @IsBoolean()
  withSamples?: boolean;
}

export class UpdateCustomerSubscriptionRequestDto {
  @ApiPropertyOptional({
    description: 'Applies the plan limits now, no invoice.',
  })
  @IsOptional()
  @IsUUID()
  planId?: string;

  @ApiPropertyOptional({ enum: BillingPeriod })
  @IsOptional()
  @IsEnum(BillingPeriod)
  period?: BillingPeriod;

  @ApiPropertyOptional({ enum: STAFF_SETTABLE_STATUSES })
  @IsOptional()
  @IsIn(STAFF_SETTABLE_STATUSES)
  status?: SubscriptionStatus;

  @ApiPropertyOptional({ example: '2027-03-20' })
  @IsOptional()
  @IsDateString()
  currentPeriodEnd?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_GRACE_DAYS)
  graceDays?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isAutoRenew?: boolean;
}

export class IssueInvoiceRequestDto {
  @ApiProperty()
  @IsUUID()
  planId!: string;

  @ApiProperty({ enum: BillingPeriod })
  @IsEnum(BillingPeriod)
  period!: BillingPeriod;
}

export class ManualPaymentRequestDto {
  @ApiProperty({ example: 'Card transfer, trace 123456' })
  @IsString()
  @MinLength(2)
  @MaxLength(INVOICE_NOTE_MAX_LENGTH)
  note!: string;
}

export class UpdateAutoRenewRequestDto {
  @ApiProperty()
  @IsBoolean()
  isAutoRenew!: boolean;
}

export class CustomerListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(CUSTOMER_SEARCH_MAX_LENGTH)
  search?: string;

  @ApiPropertyOptional({ enum: SubscriptionStatus })
  @IsOptional()
  @IsEnum(SubscriptionStatus)
  status?: SubscriptionStatus;

  @ApiPropertyOptional({ enum: ChurnRisk })
  @IsOptional()
  @IsEnum(ChurnRisk)
  risk?: ChurnRisk;
}

export class VerifyPaymentRequestDto {
  @ApiProperty({ description: 'Authority query value of the callback.' })
  @IsString()
  @MaxLength(AUTHORITY_MAX_LENGTH)
  authority!: string;

  @ApiProperty({
    example: 'OK',
    description: 'Status query value of the callback.',
  })
  @IsString()
  @MaxLength(STATUS_MAX_LENGTH)
  status!: string;
}

export class SubscriptionResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() planId!: string;
  @ApiProperty({ nullable: true }) planName!: string | null;
  @ApiProperty({ enum: SubscriptionStatus }) status!: SubscriptionStatus;
  @ApiProperty({ enum: BillingPeriod }) period!: BillingPeriod;
  @ApiProperty({ nullable: true }) trialEndsAt!: string | null;
  @ApiProperty({ nullable: true }) currentPeriodEnd!: string | null;
  @ApiProperty({ nullable: true, description: 'End plus grace days.' })
  accessEndsAt!: string | null;
  @ApiProperty() isAutoRenew!: boolean;
  @ApiProperty() graceDays!: number;
}

export class SubscriptionInvoiceResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ example: 'SUB-12' }) number!: string;
  @ApiProperty() planName!: string;
  @ApiProperty({ enum: BillingPeriod }) period!: BillingPeriod;
  @ApiProperty() amount!: number;
  @ApiProperty({ enum: SubscriptionInvoiceStatus })
  status!: SubscriptionInvoiceStatus;
  @ApiProperty() dueAt!: string;
  @ApiProperty({ nullable: true }) periodStart!: string | null;
  @ApiProperty({ nullable: true }) periodEnd!: string | null;
  @ApiProperty({ enum: SubscriptionPaymentMethod, nullable: true })
  method!: SubscriptionPaymentMethod | null;
  @ApiProperty({ nullable: true }) paidAt!: string | null;
  @ApiProperty({ nullable: true }) gatewayRef!: string | null;
  @ApiProperty({ nullable: true }) note!: string | null;
  @ApiProperty({ description: 'Pay link: /pay/{payToken}' }) payToken!: string;
  @ApiProperty() createdAt!: string;
}

export class UsageResponseDto {
  @ApiProperty() activeUsers!: number;
  @ApiProperty() maxUsers!: number;
  @ApiProperty() storageMb!: number;
  @ApiProperty() maxStorageMb!: number;
  @ApiProperty() smsThisMonth!: number;
  @ApiProperty() maxSmsPerMonth!: number;
  @ApiProperty({ nullable: true }) lastLoginAt!: string | null;
}

export class OnboardingStepResponseDto {
  @ApiProperty({ enum: OnboardingStep }) step!: OnboardingStep;
  @ApiProperty() isDone!: boolean;
}

export class CustomerListItemResponseDto {
  @ApiProperty() tenantId!: string;
  @ApiProperty() name!: string;
  @ApiProperty() slug!: string;
  @ApiProperty() tenantStatus!: string;
  @ApiProperty({ nullable: true }) contactPhone!: string | null;
  @ApiProperty() createdAt!: string;
  @ApiProperty({ enum: SubscriptionStatus, nullable: true })
  subscriptionStatus!: SubscriptionStatus | null;
  @ApiProperty({ nullable: true }) planName!: string | null;
  @ApiProperty({ nullable: true }) endsAt!: string | null;
  @ApiProperty() openInvoices!: number;
  @ApiProperty({ enum: ChurnRisk }) risk!: ChurnRisk;
  @ApiProperty({ type: UsageResponseDto }) usage!: UsageResponseDto;
}

export class CustomerDetailResponseDto extends CustomerListItemResponseDto {
  @ApiProperty({ type: SubscriptionResponseDto, nullable: true })
  subscription!: SubscriptionResponseDto | null;
  @ApiProperty({ type: [SubscriptionInvoiceResponseDto] })
  invoices!: SubscriptionInvoiceResponseDto[];
  @ApiProperty({ type: [OnboardingStepResponseDto] })
  onboarding!: OnboardingStepResponseDto[];
}

export class TenantSubscriptionResponseDto {
  @ApiProperty({ type: SubscriptionResponseDto, nullable: true })
  subscription!: SubscriptionResponseDto | null;
  @ApiProperty({ type: UsageResponseDto }) usage!: UsageResponseDto;
  @ApiProperty({ type: [SubscriptionInvoiceResponseDto] })
  invoices!: SubscriptionInvoiceResponseDto[];
  @ApiProperty({ type: [OnboardingStepResponseDto] })
  onboarding!: OnboardingStepResponseDto[];
  @ApiProperty({ type: [PlanResponseDto] }) plans!: PlanResponseDto[];
  @ApiProperty() isOnlinePaymentReady!: boolean;
}

export class PublicInvoiceResponseDto {
  @ApiProperty() number!: string;
  @ApiProperty() businessName!: string;
  @ApiProperty() planName!: string;
  @ApiProperty({ enum: BillingPeriod }) period!: BillingPeriod;
  @ApiProperty() amount!: number;
  @ApiProperty({ enum: SubscriptionInvoiceStatus })
  status!: SubscriptionInvoiceStatus;
  @ApiProperty() dueAt!: string;
  @ApiProperty({ nullable: true }) gatewayRef!: string | null;
  @ApiProperty() isOnlinePaymentReady!: boolean;
}

export class PaymentStartResponseDto {
  @ApiProperty() redirectUrl!: string;
}
