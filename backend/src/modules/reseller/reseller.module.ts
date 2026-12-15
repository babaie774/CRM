import { TenantStoreRepository } from '@modules/base/repository/infra/repository';
import { ContactModule } from '@modules/contact';
import { LeadModule } from '@modules/lead';
import { PortalModule } from '@modules/portal';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Reseller, ResellerCustomer } from './domain/entity';
import { RESELLER_READER_PORT, RESELLER_STORE_PORT } from './domain/interface';
import { ResellerReader } from './infra/repository';
import {
  PortalResellerController,
  ResellerController,
} from './presentation/controller';
import {
  ResellerFiguresService,
  ResellerListener,
  ResellerPortalService,
  ResellerService,
} from './use-case/service';

/**
 * Marketing add-on: sales agents and country representatives who see only
 * their own customers, sales and commission in the portal (25.10).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([Reseller, ResellerCustomer]),
    ContactModule,
    LeadModule,
    PortalModule,
    TenantModule,
  ],
  controllers: [ResellerController, PortalResellerController],
  providers: [
    TenantStoreRepository,
    { provide: RESELLER_STORE_PORT, useExisting: TenantStoreRepository },
    ResellerReader,
    { provide: RESELLER_READER_PORT, useExisting: ResellerReader },
    ResellerFiguresService,
    ResellerService,
    ResellerPortalService,
    ResellerListener,
  ],
})
export class ResellerModule {}
