import { ActivityModule } from '@modules/activity';
import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';
import { LeadModule } from '@modules/lead';
import { NotificationModule } from '@modules/notification';
import { TaskModule } from '@modules/task';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CallCenterSettings, CallRecord } from './domain/entity';
import {
  CALL_CENTER_SETTINGS_REPOSITORY_TOKEN,
  CALL_DIALER_PORT,
  CALL_RECORD_REPOSITORY_TOKEN,
} from './domain/interface';
import { HttpJsonDialerGateway } from './infra/gateway';
import {
  CallCenterSettingsRepository,
  CallRecordRepository,
} from './infra/repository';
import {
  CallCenterSettingsController,
  CallController,
  PublicCallEventController,
} from './presentation/controller';
import { CallCenterJob } from './presentation/job';
import {
  CallAccessService,
  CallCenterSettingsService,
  CallEventService,
  CallRecordingJobService,
  CallResultService,
  CallService,
} from './use-case/service';

/**
 * Core: calls from the phone system, click to call, missed-call queue,
 * results, transfer, figures and recording privacy (section 06, 02.05, 03.10).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([CallRecord, CallCenterSettings]),
    ActivityModule,
    ContactModule,
    IdentityModule,
    LeadModule,
    NotificationModule,
    TaskModule,
    TenantModule,
  ],
  controllers: [
    CallCenterSettingsController,
    CallController,
    PublicCallEventController,
  ],
  providers: [
    CallAccessService,
    CallCenterSettingsService,
    CallEventService,
    CallRecordingJobService,
    CallResultService,
    CallService,
    CallCenterJob,
    CallCenterSettingsRepository,
    CallRecordRepository,
    HttpJsonDialerGateway,
    {
      provide: CALL_CENTER_SETTINGS_REPOSITORY_TOKEN,
      useExisting: CallCenterSettingsRepository,
    },
    {
      provide: CALL_RECORD_REPOSITORY_TOKEN,
      useExisting: CallRecordRepository,
    },
    { provide: CALL_DIALER_PORT, useExisting: HttpJsonDialerGateway },
  ],
})
export class CallCenterModule {}
