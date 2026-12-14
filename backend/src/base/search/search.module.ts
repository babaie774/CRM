import { Global, Module } from '@nestjs/common';

import { SearchRegistryService } from './use-case/service';

@Global()
@Module({
  providers: [SearchRegistryService],
  exports: [SearchRegistryService],
})
export class SearchRegistryModule {}
