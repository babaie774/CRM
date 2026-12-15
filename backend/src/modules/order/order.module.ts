import { CatalogModule } from '@modules/catalog';
import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';
import { InvoiceModule } from '@modules/invoice';
import { NotificationModule } from '@modules/notification';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Order, OrderItem } from './domain/entity';
import { ORDER_REPOSITORY_TOKEN } from './domain/interface';
import { OrderContactPurgeGuard } from './infra/provider';
import { OrderRepository } from './infra/repository';
import { OrderController } from './presentation/controller';
import { ORDER_CREATION_PORT } from './use-case/port';
import { OrderContactMergeListener, OrderService } from './use-case/service';

/** Orders, invoice request and service handoff (09.08-09.10). */
@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem]),
    ContactModule,
    CatalogModule,
    IdentityModule,
    InvoiceModule,
    NotificationModule,
  ],
  controllers: [OrderController],
  providers: [
    OrderContactPurgeGuard,
    OrderService,
    OrderContactMergeListener,
    OrderRepository,
    { provide: ORDER_REPOSITORY_TOKEN, useExisting: OrderRepository },
    { provide: ORDER_CREATION_PORT, useExisting: OrderService },
  ],
  exports: [ORDER_CREATION_PORT],
})
export class OrderModule {}
