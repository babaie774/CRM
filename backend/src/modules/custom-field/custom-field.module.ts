import { CatalogModule } from '@modules/catalog';
import { ContactModule } from '@modules/contact';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CustomFieldDefinition, CustomFieldValue } from './domain/entity';
import {
  CUSTOM_FIELD_DEFINITION_REPOSITORY_TOKEN,
  CUSTOM_FIELD_VALUE_REPOSITORY_TOKEN,
} from './domain/interface';
import { CustomFieldSetupContributor } from './infra/provider';
import {
  CustomFieldDefinitionRepository,
  CustomFieldValueRepository,
} from './infra/repository';
import { CustomFieldController } from './presentation/controller';
import {
  CUSTOM_FIELD_PORTAL_PORT,
  CUSTOM_FIELD_STAGE_PORT,
} from './use-case/port';
import {
  CustomFieldService,
  CustomFieldValueService,
  CustomFieldPortalService,
} from './use-case/service';

/** Tenant-defined fields on contacts, deals, tickets, invoices and orders (section 11). */
@Module({
  imports: [
    TypeOrmModule.forFeature([CustomFieldDefinition, CustomFieldValue]),
    ContactModule,
    CatalogModule,
  ],
  controllers: [CustomFieldController],
  providers: [
    CustomFieldSetupContributor,
    CustomFieldPortalService,
    {
      provide: CUSTOM_FIELD_PORTAL_PORT,
      useExisting: CustomFieldPortalService,
    },
    {
      provide: CUSTOM_FIELD_STAGE_PORT,
      useExisting: CustomFieldPortalService,
    },
    CustomFieldService,
    CustomFieldValueService,
    CustomFieldDefinitionRepository,
    CustomFieldValueRepository,
    {
      provide: CUSTOM_FIELD_DEFINITION_REPOSITORY_TOKEN,
      useExisting: CustomFieldDefinitionRepository,
    },
    {
      provide: CUSTOM_FIELD_VALUE_REPOSITORY_TOKEN,
      useExisting: CustomFieldValueRepository,
    },
  ],
  exports: [CUSTOM_FIELD_PORTAL_PORT, CUSTOM_FIELD_STAGE_PORT],
})
export class CustomFieldModule {}
