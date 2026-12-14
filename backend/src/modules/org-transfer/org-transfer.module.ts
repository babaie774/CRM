import { IdentityModule } from '@modules/identity';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';

import { ORG_DATA_REPOSITORY_TOKEN } from './domain/interface';
import { OrgDataRepository } from './infra/repository';
import { OrgTransferController } from './presentation/controller';
import {
  OrgTransferFilesService,
  OrgTransferService,
} from './use-case/service';

/** Core: the whole organization to one encrypted file and back (16.08, 16.14). */
@Module({
  imports: [IdentityModule, TenantModule],
  controllers: [OrgTransferController],
  providers: [
    OrgDataRepository,
    { provide: ORG_DATA_REPOSITORY_TOKEN, useExisting: OrgDataRepository },
    OrgTransferFilesService,
    OrgTransferService,
  ],
})
export class OrgTransferModule {}
