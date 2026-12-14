import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Attachment } from './domain/entity';
import {
  ATTACHMENT_REPOSITORY_TOKEN,
  FILE_STORAGE_TOKEN,
} from './domain/interface';
import { LocalFileStorageGateway } from './infra/gateway';
import { AttachmentTrashProvider } from './infra/provider';
import { AttachmentRepository } from './infra/repository';
import { AttachmentController } from './presentation/controller';
import { ATTACHMENT_PORTAL_PORT } from './use-case/port';
import {
  AttachmentContactMergeListener,
  AttachmentService,
  AttachmentPortalService,
} from './use-case/service';

/** Files on any record, with a visibility limit (15.12). */
@Module({
  imports: [
    TypeOrmModule.forFeature([Attachment]),
    ContactModule,
    IdentityModule,
    TenantModule,
  ],
  controllers: [AttachmentController],
  providers: [
    AttachmentPortalService,
    { provide: ATTACHMENT_PORTAL_PORT, useExisting: AttachmentPortalService },
    AttachmentTrashProvider,
    AttachmentService,
    AttachmentContactMergeListener,
    AttachmentRepository,
    LocalFileStorageGateway,
    { provide: ATTACHMENT_REPOSITORY_TOKEN, useExisting: AttachmentRepository },
    { provide: FILE_STORAGE_TOKEN, useExisting: LocalFileStorageGateway },
  ],
  exports: [ATTACHMENT_PORTAL_PORT],
})
export class AttachmentModule {}
