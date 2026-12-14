import { TenantStoreRepository } from '@modules/base/repository/infra/repository';
import { CatalogModule } from '@modules/catalog';
import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';
import { NotificationModule } from '@modules/notification';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  CommissionEntry,
  DiscountCode,
  DiscountRedemption,
  LoyaltyEntry,
  SalesGrowthSettings,
  UpsellOffer,
  UpsellRule,
} from './domain/entity';
import {
  COMMISSION_REPOSITORY_TOKEN,
  DISCOUNT_CODE_REPOSITORY_TOKEN,
  GROWTH_QUERY_REPOSITORY_TOKEN,
  LOYALTY_REPOSITORY_TOKEN,
  SALES_GROWTH_SETTINGS_REPOSITORY_TOKEN,
  UPSELL_STORE_PORT,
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
  UpsellController,
} from './presentation/controller';
import {
  CommissionService,
  DiscountCodeService,
  GrowthSettingsService,
  LoyaltyService,
  SalesGrowthListener,
  UpsellService,
} from './use-case/service';

/**
 * Marketing add-on: discount codes with manager approval (25.09, 10.06),
 * commission shares (25.06), the loyalty club (25.23) and upsell offers
 * after a purchase (25.07).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      SalesGrowthSettings,
      DiscountCode,
      DiscountRedemption,
      CommissionEntry,
      LoyaltyEntry,
      UpsellRule,
      UpsellOffer,
    ]),
    CatalogModule,
    ContactModule,
    IdentityModule,
    NotificationModule,
    TenantModule,
  ],
  controllers: [
    GrowthSettingsController,
    DiscountCodeController,
    CommissionController,
    LoyaltyController,
    UpsellController,
  ],
  providers: [
    GrowthSettingsService,
    DiscountCodeService,
    CommissionService,
    LoyaltyService,
    SalesGrowthListener,
    UpsellService,
    TenantStoreRepository,
    { provide: UPSELL_STORE_PORT, useExisting: TenantStoreRepository },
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
