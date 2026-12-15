import { timingSafeEqual } from 'node:crypto';

import { Public } from '@modules/base/auth/presentation/decorator';
import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import { Environment } from '@modules/base/core/domain/interface';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { ok, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Get, Headers, Post, Req } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags } from '@nestjs/swagger';
import { FastifyRequest } from 'fastify';

import {
  METRICS_TOKEN_HEADER,
  MINUTE_MS,
  MONITORING_MESSAGES as M,
} from '../../domain/constant';
import { clientErrorEndpoint, metricsEndpoint } from '../../use-case/config';
import { ClientErrorRequestDto, MetricsResponseDto } from '../../use-case/dto';
import {
  ErrorRecorderService,
  RequestMetricsService,
} from '../../use-case/service';

const SECOND_MS = 1000;
const HOUR_MINUTES = 60;

const isSameToken = (given: string, expected: string): boolean => {
  const left = Buffer.from(given);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
};

/** Metrics for the tech team and browser error reports (16.17). */
@ApiTags('Monitoring')
@Public()
@Controller()
export class MonitoringController {
  private readonly token: string;

  constructor(
    private readonly metrics: RequestMetricsService,
    private readonly recorder: ErrorRecorderService,
    config: ConfigService
  ) {
    this.token = config.getOrThrow<Environment>(
      ENVIRONMENT_CONFIG_KEY
    ).monitoring.metricsToken;
  }

  @Get('monitoring/metrics')
  @ApiEndpoint(metricsEndpoint())
  async metricsView(
    @Headers(METRICS_TOKEN_HEADER) given = ''
  ): One<MetricsResponseDto> {
    if (!this.token || !isSameToken(given, this.token)) {
      throw AppException.notFound();
    }
    const snapshot = this.metrics.snapshot();
    return ok(
      {
        ...snapshot,
        uptimeSeconds: Math.round(
          (Date.now() - snapshot.startedAt.getTime()) / SECOND_MS
        ),
        errorsLastHour: await this.recorder.countSince(
          new Date(Date.now() - HOUR_MINUTES * MINUTE_MS)
        ),
      },
      M.METRICS_LOADED
    );
  }

  @Post('public/client-errors')
  @ApiEndpoint(clientErrorEndpoint())
  async clientError(
    @Body() body: ClientErrorRequestDto,
    @Req() request: FastifyRequest
  ): One<null> {
    await this.recorder.recordClient(body, request.ip);
    return ok(null, M.CLIENT_ERROR_SAVED);
  }
}
