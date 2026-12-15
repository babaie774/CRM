import { CommunicationModule } from '@modules/communication';

import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ErrorEvent } from './domain/entity';
import { ERROR_EVENT_REPOSITORY_TOKEN } from './domain/interface';
import { BotAlertGateway, HttpHealthProbeGateway } from './infra/gateway';
import { ErrorEventRepository } from './infra/repository';
import { MonitoringController } from './presentation/controller';
import { RequestMetricsInterceptor } from './presentation/interceptor';
import { MonitoringJob } from './presentation/job';
import { ServerErrorListener } from './presentation/listener';
import { ALERT_BOT_PORT, HEALTH_PROBE_PORT } from './use-case/port';
import {
  ErrorRecorderService,
  MonitoringAlertService,
  RequestMetricsService,
} from './use-case/service';

/**
 * Core, for the vendor's tech team: server and browser errors, slow
 * requests, response times, an uptime check and alerts by SMS or a
 * messenger bot (16.17). It has no screen.
 */
@Module({
  imports: [TypeOrmModule.forFeature([ErrorEvent]), CommunicationModule],
  controllers: [MonitoringController],
  providers: [
    ErrorEventRepository,
    {
      provide: ERROR_EVENT_REPOSITORY_TOKEN,
      useExisting: ErrorEventRepository,
    },
    BotAlertGateway,
    { provide: ALERT_BOT_PORT, useExisting: BotAlertGateway },
    HttpHealthProbeGateway,
    { provide: HEALTH_PROBE_PORT, useExisting: HttpHealthProbeGateway },
    RequestMetricsService,
    ErrorRecorderService,
    MonitoringAlertService,
    ServerErrorListener,
    MonitoringJob,
    { provide: APP_INTERCEPTOR, useClass: RequestMetricsInterceptor },
  ],
})
export class MonitoringModule {}
