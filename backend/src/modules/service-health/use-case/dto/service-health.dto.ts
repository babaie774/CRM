import { ApiProperty } from '@nestjs/swagger';

import { MonitoredService, ServiceState } from '../../domain/enum';

export class ServiceStatusResponseDto {
  @ApiProperty({ enum: MonitoredService }) service!: MonitoredService;
  @ApiProperty({ enum: ServiceState }) state!: ServiceState;
  @ApiProperty({ description: 'Calls in the last 24 hours.' }) total!: number;
  @ApiProperty({ description: 'Failed calls in the last 24 hours.' })
  failed!: number;
  @ApiProperty({ nullable: true }) lastError!: string | null;
  @ApiProperty({ nullable: true }) lastFailedAt!: Date | null;
  @ApiProperty({ nullable: true }) lastOkAt!: Date | null;
}

export class ServiceHealthResponseDto {
  @ApiProperty() checkedAt!: Date;
  @ApiProperty({ description: 'Hours the counts cover.' }) windowHours!: number;
  @ApiProperty({ type: [ServiceStatusResponseDto] })
  services!: ServiceStatusResponseDto[];
}
