import { TenantStoreRepository } from '@modules/base/repository/infra/repository';
import { ContactModule } from '@modules/contact';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PriceList, PricingSettings, Product } from './domain/entity';
import {
  CATALOG_STORE_PORT,
  PRODUCT_REPOSITORY_TOKEN,
} from './domain/interface';
import { ProductTrashProvider } from './infra/provider';
import { ProductRepository } from './infra/repository';
import {
  PriceListController,
  ProductController,
} from './presentation/controller';
import { PRODUCT_LOOKUP_PORT } from './use-case/port';
import { PricingService, ProductService } from './use-case/service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, PriceList, PricingSettings]),
    ContactModule,
  ],
  controllers: [ProductController, PriceListController],
  providers: [
    ProductTrashProvider,
    ProductService,
    PricingService,
    ProductRepository,
    TenantStoreRepository,
    { provide: PRODUCT_REPOSITORY_TOKEN, useExisting: ProductRepository },
    { provide: CATALOG_STORE_PORT, useExisting: TenantStoreRepository },
    { provide: PRODUCT_LOOKUP_PORT, useExisting: ProductService },
  ],
  exports: [PRODUCT_LOOKUP_PORT],
})
export class CatalogModule {}
