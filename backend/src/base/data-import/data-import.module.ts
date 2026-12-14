import { Global, Module } from '@nestjs/common';

import { ImportRegistryService } from './use-case/service';

@Global()
@Module({
  providers: [ImportRegistryService],
  exports: [ImportRegistryService],
})
export class ImportRegistryModule {}
