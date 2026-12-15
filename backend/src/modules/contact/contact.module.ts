import { IdentityModule } from '@modules/identity';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Contact, ContactRelation } from './domain/entity';
import {
  CONTACT_RELATION_REPOSITORY_TOKEN,
  CONTACT_REPOSITORY_TOKEN,
} from './domain/interface';
import {
  ContactImportTarget,
  ContactSetupContributor,
  ContactTrashProvider,
} from './infra/provider';
import {
  ContactRelationRepository,
  ContactRepository,
} from './infra/repository';
import { ContactController } from './presentation/controller';
import { CONTACT_INTAKE_PORT, CONTACT_REFERENCE_PORT } from './use-case/port';
import {
  ContactBulkService,
  ContactCommandService,
  ContactIntakeService,
  ContactQueryService,
  ContactRelationService,
  ContactSearchProvider,
} from './use-case/service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Contact, ContactRelation]),
    IdentityModule,
  ],
  controllers: [ContactController],
  providers: [
    ContactTrashProvider,
    ContactImportTarget,
    ContactSetupContributor,
    ContactBulkService,
    ContactCommandService,
    ContactIntakeService,
    ContactQueryService,
    ContactRelationService,
    ContactSearchProvider,
    ContactRepository,
    ContactRelationRepository,
    { provide: CONTACT_REPOSITORY_TOKEN, useExisting: ContactRepository },
    {
      provide: CONTACT_RELATION_REPOSITORY_TOKEN,
      useExisting: ContactRelationRepository,
    },
    { provide: CONTACT_REFERENCE_PORT, useExisting: ContactQueryService },
    { provide: CONTACT_INTAKE_PORT, useExisting: ContactIntakeService },
  ],
  exports: [CONTACT_REFERENCE_PORT, CONTACT_INTAKE_PORT],
})
export class ContactModule {}
