import { Public } from '@modules/base/auth/presentation/decorator';
import { COMMON_MESSAGES } from '@modules/base/core/domain/constant';
import {
  HEALTH_CONTROLLER_PATH,
  HEALTH_DATABASE_KEY,
  HEALTH_LIVE_PATH,
  HEALTH_MESSAGES,
  HEALTH_READY_PATH,
  HEALTH_STATUS_UP,
} from '@modules/base/health/domain/constant';
import {
  healthLiveEndpoint,
  healthReadyEndpoint,
} from '@modules/base/health/use-case/config';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { GetResponseFactory } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { HealthCheckService, TypeOrmHealthIndicator } from '@nestjs/terminus';

interface HealthResponseData {
  status: string;
}

@ApiTags('Health')
@Public()
@Controller(HEALTH_CONTROLLER_PATH)
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly database: TypeOrmHealthIndicator
  ) {}

  @Get(HEALTH_LIVE_PATH)
  @ApiEndpoint(healthLiveEndpoint())
  live(): UnifiedGetResponse<HealthResponseData> {
    return GetResponseFactory.createGetResponse({
      data: { status: HEALTH_STATUS_UP },
      message: HEALTH_MESSAGES.SERVICE_IS_UP,
    });
  }

  @Get(HEALTH_READY_PATH)
  @ApiEndpoint(healthReadyEndpoint())
  async ready(): Promise<UnifiedGetResponse<HealthResponseData>> {
    const result = await this.health.check([
      () => this.database.pingCheck(HEALTH_DATABASE_KEY),
    ]);
    return GetResponseFactory.createGetResponse({
      data: {
        status: result.status === 'ok' ? HEALTH_STATUS_UP : result.status,
      },
      message: COMMON_MESSAGES.OPERATION_COMPLETED,
    });
  }
}
