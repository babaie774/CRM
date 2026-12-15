import { Global, Module } from '@nestjs/common';
import { ClsModule } from 'nestjs-cls';

import { RequestContextService } from './use-case/service';

@Global()
@Module({
  imports: [ClsModule.forRoot({ global: true, middleware: { mount: true } })],
  providers: [RequestContextService],
  exports: [RequestContextService],
})
export class RequestContextModule {}
