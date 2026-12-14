import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Attachment } from './domain/entity';
import {
  ATTACHMENT_REPOSITORY_TOKEN,
  FILE_STORAGE_TOKEN,
} from './domain/interface';
import { LocalFileStorageGateway } from './infra/gateway';
import { AttachmentRepository } from './infra/repository';
import { AttachmentController } from './presentation/controller';
import {
  AttachmentContactMergeListener,
  AttachmentService,
} from './use-case/service';

/** Files on any record, with a visibility limit (15.12). */
@Module({
  imports: [
    TypeOrmModule.forFeature([Attachment]),
    ContactModule,
    IdentityModule,
  ],
  controllers: [AttachmentController],
  providers: [
    AttachmentService,
    AttachmentContactMergeListener,
    AttachmentRepository,
    LocalFileStorageGateway,
    { provide: ATTACHMENT_REPOSITORY_TOKEN, useExisting: AttachmentRepository },
    { provide: FILE_STORAGE_TOKEN, useExisting: LocalFileStorageGateway },
  ],
})
export class AttachmentModule {}
