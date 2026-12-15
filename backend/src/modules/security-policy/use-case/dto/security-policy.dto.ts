import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, Max, Min } from 'class-validator';

import { KEEP_DAYS_MAX, KEEP_DAYS_MIN } from '../../domain/constant';

export class SaveSecurityPolicyRequestDto {
  @ApiProperty()
  @IsBoolean()
  requireTwoFactorForManagers!: boolean;

  @ApiProperty({
    nullable: true,
    minimum: KEEP_DAYS_MIN,
    maximum: KEEP_DAYS_MAX,
    description: 'Days to keep the security and change log. Null keeps it all.',
  })
  @IsOptional()
  @IsInt()
  @Min(KEEP_DAYS_MIN)
  @Max(KEEP_DAYS_MAX)
  auditKeepDays!: number | null;

  @ApiProperty({
    nullable: true,
    minimum: KEEP_DAYS_MIN,
    maximum: KEEP_DAYS_MAX,
    description: 'Days to keep the sent message log. Null keeps it all.',
  })
  @IsOptional()
  @IsInt()
  @Min(KEEP_DAYS_MIN)
  @Max(KEEP_DAYS_MAX)
  messageKeepDays!: number | null;
}

export class SecurityPolicyResponseDto {
  @ApiProperty() requireTwoFactorForManagers!: boolean;
  @ApiProperty({ type: Number, nullable: true }) auditKeepDays!: number | null;
  @ApiProperty({ type: Number, nullable: true }) messageKeepDays!:
    number | null;
  @ApiProperty({
    description: 'Fixed: days a deleted record stays in the trash.',
  })
  trashKeepDays!: number;
  @ApiProperty({ description: 'Fixed: days a daily backup is kept.' })
  backupKeepDays!: number;
  @ApiProperty({ description: 'Fixed limits the owner can choose between.' })
  keepDaysMin!: number;
  @ApiProperty() keepDaysMax!: number;
}
