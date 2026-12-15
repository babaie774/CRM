import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

import {
  APP_VERSION_MAX,
  ERROR_MESSAGE_MAX,
  ERROR_ROUTE_MAX,
  ERROR_STACK_MAX,
} from '../../domain/constant';
import { ErrorSource } from '../../domain/enum';

/** An error the web panel caught in the browser (16.17). */
export class ClientErrorRequestDto {
  @ApiProperty({ maxLength: ERROR_MESSAGE_MAX })
  @IsString()
  @MinLength(1)
  @MaxLength(ERROR_MESSAGE_MAX)
  message!: string;

  @ApiPropertyOptional({ maxLength: ERROR_STACK_MAX })
  @IsOptional()
  @IsString()
  @MaxLength(ERROR_STACK_MAX)
  stack?: string;

  @ApiProperty({ example: '/contacts', maxLength: ERROR_ROUTE_MAX })
  @IsString()
  @MaxLength(ERROR_ROUTE_MAX)
  path!: string;

  @ApiPropertyOptional({ maxLength: APP_VERSION_MAX })
  @IsOptional()
  @IsString()
  @MaxLength(APP_VERSION_MAX)
  appVersion?: string;
}

export class ErrorCountResponseDto {
  @ApiProperty({ enum: ErrorSource }) source!: ErrorSource;
  @ApiProperty({ description: 'Different errors seen in the last hour.' })
  events!: number;
}

export class MetricsResponseDto {
  @ApiProperty() startedAt!: Date;
  @ApiProperty() uptimeSeconds!: number;
  @ApiProperty({ description: 'Requests this API process answered.' })
  requests!: number;
  @ApiProperty({ description: 'Of those, answered with a 5xx status.' })
  serverErrors!: number;
  @ApiProperty({ description: 'Slower than SLOW_REQUEST_MS.' })
  slowRequests!: number;
  @ApiProperty({
    description: 'Response time percentiles of the last 1000 requests, ms.',
  })
  p50Ms!: number;
  @ApiProperty() p95Ms!: number;
  @ApiProperty() p99Ms!: number;
  @ApiProperty({ type: [ErrorCountResponseDto] })
  errorsLastHour!: ErrorCountResponseDto[];
}
