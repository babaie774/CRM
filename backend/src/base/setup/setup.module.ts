import { Global, Module } from '@nestjs/common';

import { SetupRegistryService } from './use-case/service';

@Global()
@Module({
  providers: [SetupRegistryService],
  exports: [SetupRegistryService],
})
export class SetupRegistryModule {}
