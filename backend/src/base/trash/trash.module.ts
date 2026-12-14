import { Global, Module } from '@nestjs/common';

import { TrashRegistryService } from './use-case/service';

@Global()
@Module({
  providers: [TrashRegistryService],
  exports: [TrashRegistryService],
})
export class TrashRegistryModule {}
