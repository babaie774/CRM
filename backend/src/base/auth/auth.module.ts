import { Global, Module } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';

import { AuthGuard } from './presentation/guard';
import { HiddenFieldsInterceptor } from './presentation/interceptor';
import {
  AccessTokenService,
  ActorAccessRegistry,
  ApiKeyRateLimiter,
  ApiKeyVerifierRegistry,
} from './use-case/service';

@Global()
@Module({
  imports: [JwtModule.register({})],
  providers: [
    AccessTokenService,
    ApiKeyVerifierRegistry,
    ApiKeyRateLimiter,
    ActorAccessRegistry,
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_INTERCEPTOR, useClass: HiddenFieldsInterceptor },
  ],
  exports: [AccessTokenService, ApiKeyVerifierRegistry, ActorAccessRegistry],
})
export class AuthModule {}
