import {
  ENVIRONMENT_CONFIG_KEY,
  Environment,
} from '@modules/base/core/infra/config';

import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { buildTypeOrmDataSourceOptions } from './infra/config';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        ...buildTypeOrmDataSourceOptions(
          config.getOrThrow<Environment>(ENVIRONMENT_CONFIG_KEY).database
        ),
        autoLoadEntities: true,
      }),
    }),
  ],
})
export class RepositoryModule {}
