import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Product } from './domain/entity';
import { PRODUCT_REPOSITORY_TOKEN } from './domain/interface';
import { ProductTrashProvider } from './infra/provider';
import { ProductRepository } from './infra/repository';
import { ProductController } from './presentation/controller';
import { PRODUCT_LOOKUP_PORT } from './use-case/port';
import { ProductService } from './use-case/service';

@Module({
  imports: [TypeOrmModule.forFeature([Product])],
  controllers: [ProductController],
  providers: [
    ProductTrashProvider,
    ProductService,
    ProductRepository,
    { provide: PRODUCT_REPOSITORY_TOKEN, useExisting: ProductRepository },
    { provide: PRODUCT_LOOKUP_PORT, useExisting: ProductService },
  ],
  exports: [PRODUCT_LOOKUP_PORT],
})
export class CatalogModule {}
