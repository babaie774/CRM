import { TenantStoreRepository } from '@modules/base/repository/infra/repository';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { DocTemplate } from './domain/entity';
import { DOC_DATA_READER_PORT, DT_STORE_PORT } from './domain/interface';
import { DocDataReader } from './infra/repository';
import { DocTemplateController } from './presentation/controller';
import { DocTemplateService } from './use-case/service';

/**
 * Document templates (core): printable invoices, contracts and customer
 * letters with a logo and {{fields}} filled from the record (25.01).
 */
@Module({
  imports: [TypeOrmModule.forFeature([DocTemplate])],
  controllers: [DocTemplateController],
  providers: [
    TenantStoreRepository,
    { provide: DT_STORE_PORT, useExisting: TenantStoreRepository },
    DocDataReader,
    { provide: DOC_DATA_READER_PORT, useExisting: DocDataReader },
    DocTemplateService,
  ],
})
export class DocumentTemplateModule {}
