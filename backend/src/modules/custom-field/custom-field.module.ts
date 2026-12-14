import { CatalogModule } from '@modules/catalog';
import { ContactModule } from '@modules/contact';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CustomFieldDefinition, CustomFieldValue } from './domain/entity';
import {
  CUSTOM_FIELD_DEFINITION_REPOSITORY_TOKEN,
  CUSTOM_FIELD_VALUE_REPOSITORY_TOKEN,
} from './domain/interface';
import {
  CustomFieldDefinitionRepository,
  CustomFieldValueRepository,
} from './infra/repository';
import { CustomFieldController } from './presentation/controller';
import {
  CustomFieldService,
  CustomFieldValueService,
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
})
export class CustomFieldModule {}
