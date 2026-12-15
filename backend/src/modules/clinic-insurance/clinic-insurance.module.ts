import { TenantStoreRepository } from '@modules/base/repository/infra/repository';
import { ClinicModule } from '@modules/clinic';
import { ContactModule } from '@modules/contact';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { InsuranceCheck, InsuranceLink, Prescription } from './domain/entity';
import {
  CLINIC_INSURANCE_STORE_PORT,
  INSURANCE_GATEWAY_PORT,
  INSURANCE_LINK_REPOSITORY_TOKEN,
} from './domain/interface';
import { HttpJsonInsuranceGateway } from './infra/gateway';
import { InsuranceLinkRepository } from './infra/repository';
import { ClinicInsuranceController } from './presentation/controller';
import {
  InsuranceCheckService,
  InsuranceLinkService,
  PrescriptionService,
} from './use-case/service';

/**
 * Clinic add-on: insurance coverage checks at reception and electronic
 * prescriptions, through a bridge to the insurers or by hand (28.14).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([InsuranceLink, InsuranceCheck, Prescription]),
    ClinicModule,
    ContactModule,
  ],
  controllers: [ClinicInsuranceController],
  providers: [
    TenantStoreRepository,
    {
      provide: CLINIC_INSURANCE_STORE_PORT,
      useExisting: TenantStoreRepository,
    },
    InsuranceLinkRepository,
    {
      provide: INSURANCE_LINK_REPOSITORY_TOKEN,
      useExisting: InsuranceLinkRepository,
    },
    HttpJsonInsuranceGateway,
    { provide: INSURANCE_GATEWAY_PORT, useExisting: HttpJsonInsuranceGateway },
    InsuranceLinkService,
    InsuranceCheckService,
    PrescriptionService,
  ],
})
export class ClinicInsuranceModule {}
