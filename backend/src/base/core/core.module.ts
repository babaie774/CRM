import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { environmentConfig, environmentSchema } from './infra/config';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [environmentConfig],
      validationSchema: environmentSchema,
    }),
  ],
})
export class CoreModule {}
