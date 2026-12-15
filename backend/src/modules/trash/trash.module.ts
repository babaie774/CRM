import { Module } from '@nestjs/common';

import { TrashController } from './presentation/controller';
import { TrashPurgeJob } from './presentation/job';
import {
  TrashContactListener,
  TrashPurgeService,
  TrashService,
} from './use-case/service';

/** The recycle bin over every module that registered a provider (12.12). */
@Module({
  controllers: [TrashController],
  providers: [
    TrashService,
    TrashPurgeService,
    TrashContactListener,
    TrashPurgeJob,
  ],
})
export class TrashModule {}
