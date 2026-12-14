import { TenantStoreRepository } from '@modules/base/repository/infra/repository';
import { IdentityModule } from '@modules/identity';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  CustomRole,
  OrgUnit,
  OrgUnitMember,
  UserCustomRole,
} from './domain/entity';
import { ACCESS_STORE_PORT } from './domain/interface';
import {
  CustomRoleController,
  OrgUnitController,
} from './presentation/controller';
import { ORG_UNIT_DIRECTORY_PORT } from './use-case/port';
import {
  AccessResolverService,
  CustomRoleService,
  OrgUnitService,
} from './use-case/service';

/**
 * Core: custom roles with a section × action × scope matrix, hidden
 * fields, and branches and units (12.01–12.13, 16.03). It registers the
 * resolver the auth guard and the tenant repositories use.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      CustomRole,
      UserCustomRole,
      OrgUnit,
      OrgUnitMember,
    ]),
    IdentityModule,
  ],
  controllers: [CustomRoleController, OrgUnitController],
  providers: [
    TenantStoreRepository,
    { provide: ACCESS_STORE_PORT, useExisting: TenantStoreRepository },
    AccessResolverService,
    CustomRoleService,
    OrgUnitService,
    { provide: ORG_UNIT_DIRECTORY_PORT, useExisting: OrgUnitService },
  ],
  exports: [ORG_UNIT_DIRECTORY_PORT],
})
export class AccessModule {}
