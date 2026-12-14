import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Activity } from './domain/entity';
import { ACTIVITY_REPOSITORY_TOKEN } from './domain/interface';
import { ActivityRepository } from './infra/repository';
import { ActivityController } from './presentation/controller';
import { ActivityService } from './use-case/service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Activity]),
    ContactModule,
    IdentityModule,
  ],
  controllers: [ActivityController],
  providers: [
    ActivityService,
    ActivityRepository,
    { provide: ACTIVITY_REPOSITORY_TOKEN, useExisting: ActivityRepository },
  ],
})
export class ActivityModule {}
