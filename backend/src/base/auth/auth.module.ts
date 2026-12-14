import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';

import { AuthGuard } from './presentation/guard';
import { AccessTokenService, ApiKeyVerifierRegistry } from './use-case/service';

@Global()
@Module({
  imports: [JwtModule.register({})],
  providers: [
    AccessTokenService,
    ApiKeyVerifierRegistry,
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
  exports: [AccessTokenService, ApiKeyVerifierRegistry],
})
export class AuthModule {}
