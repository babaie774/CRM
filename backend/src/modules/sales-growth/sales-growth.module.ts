import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  CommissionEntry,
  DiscountCode,
  DiscountRedemption,
  LoyaltyEntry,
  SalesGrowthSettings,
} from './domain/entity';
import {
  COMMISSION_REPOSITORY_TOKEN,
  DISCOUNT_CODE_REPOSITORY_TOKEN,
  GROWTH_QUERY_REPOSITORY_TOKEN,
  LOYALTY_REPOSITORY_TOKEN,
  SALES_GROWTH_SETTINGS_REPOSITORY_TOKEN,
} from './domain/interface';
import {
  CommissionRepository,
  DiscountCodeRepository,
  GrowthQueryRepository,
  LoyaltyRepository,
  SalesGrowthSettingsRepository,
} from './infra/repository';
import {
  CommissionController,
  DiscountCodeController,
  GrowthSettingsController,
  LoyaltyController,
} from './presentation/controller';
import {
  CommissionService,
  DiscountCodeService,
  GrowthSettingsService,
  LoyaltyService,
  SalesGrowthListener,
} from './use-case/service';

/**
 * Marketing add-on: discount codes with manager approval (25.09, 10.06),
 * commission shares (25.06) and the loyalty club (25.23).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      SalesGrowthSettings,
      DiscountCode,
      DiscountRedemption,
      CommissionEntry,
      LoyaltyEntry,
    ]),
    ContactModule,
    IdentityModule,
    TenantModule,
  ],
  controllers: [
    GrowthSettingsController,
    DiscountCodeController,
    CommissionController,
    LoyaltyController,
  ],
  providers: [
    GrowthSettingsService,
    DiscountCodeService,
    CommissionService,
    LoyaltyService,
    SalesGrowthListener,
    SalesGrowthSettingsRepository,
    DiscountCodeRepository,
    CommissionRepository,
    LoyaltyRepository,
    GrowthQueryRepository,
    {
      provide: SALES_GROWTH_SETTINGS_REPOSITORY_TOKEN,
      useExisting: SalesGrowthSettingsRepository,
    },
    {
      provide: DISCOUNT_CODE_REPOSITORY_TOKEN,
      useExisting: DiscountCodeRepository,
    },
    { provide: COMMISSION_REPOSITORY_TOKEN, useExisting: CommissionRepository },
    { provide: LOYALTY_REPOSITORY_TOKEN, useExisting: LoyaltyRepository },
    {
      provide: GROWTH_QUERY_REPOSITORY_TOKEN,
      useExisting: GrowthQueryRepository,
    },
  ],
})
export class SalesGrowthModule {}
