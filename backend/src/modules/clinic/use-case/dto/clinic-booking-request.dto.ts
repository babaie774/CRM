import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

import { MAX_AMOUNT, NOTE_MAX_LENGTH } from '../../domain/constant';
import { WaitlistStatus, WalletEntryKind } from '../../domain/enum';

export class CreateBookingRequestDto {
  @ApiProperty() @IsUUID() contactId!: string;
  @ApiProperty() @IsUUID() doctorUserId!: string;
  @ApiProperty() @IsUUID() serviceId!: string;
  @ApiProperty({ example: '2026-12-20T06:30:00Z' })
  @IsDateString()
  startsAt!: string;

  @ApiPropertyOptional({ description: 'Deposit paid now, in Rials.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_AMOUNT)
  depositPaid?: number;

  @ApiPropertyOptional({
    description: 'The waiting list entry this booking fills.',
  })
  @IsOptional()
  @IsUUID()
  waitlistId?: string;
}

export class BookingRangeQueryRequestDto {
  @ApiProperty() @IsDateString() from!: string;
  @ApiProperty() @IsDateString() to!: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() doctorUserId?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() contactId?: string;
}

export class RescheduleRequestDto {
  @ApiProperty() @IsDateString() startsAt!: string;

  @ApiPropertyOptional({
    description: 'The clinic asked; no limit or late rule.',
  })
  @IsOptional()
  @IsBoolean()
  isByClinic?: boolean;
}

export class CancelBookingRequestDto {
  @ApiPropertyOptional({ description: 'The clinic cancelled; never late.' })
  @IsOptional()
  @IsBoolean()
  isByClinic?: boolean;
}

export class DepositRequestDto {
  @ApiProperty({ description: 'Rials.' })
  @IsInt()
  @Min(1)
  @Max(MAX_AMOUNT)
  amount!: number;
}

export class AddWaitlistRequestDto {
  @ApiProperty() @IsUUID() contactId!: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() doctorUserId?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() serviceId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(NOTE_MAX_LENGTH)
  note?: string;
}

export class WaitlistQueryRequestDto {
  @ApiPropertyOptional({ enum: WaitlistStatus })
  @IsOptional()
  @IsEnum(WaitlistStatus)
  status?: WaitlistStatus;
}

const MANUAL_KINDS = [
  WalletEntryKind.CHARGE,
  WalletEntryKind.REFUND,
  WalletEntryKind.ADJUST,
] as const;

export class WalletEntryRequestDto {
  @ApiProperty({
    enum: MANUAL_KINDS,
    description: 'charge adds, refund pays back, adjust is signed.',
  })
  @IsEnum(WalletEntryKind)
  kind!: WalletEntryKind;

  @ApiProperty({ description: 'Rials.' })
  @IsInt()
  @Min(-MAX_AMOUNT)
  @Max(MAX_AMOUNT)
  amount!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(NOTE_MAX_LENGTH)
  note?: string;
}

export class NextBookingRequestDto {
  @ApiProperty({ example: '2027-01-05T06:30:00Z' })
  @IsDateString()
  startsAt!: string;
}

export class ServiceQueryRequestDto {
  @ApiPropertyOptional({ description: 'Only active services.' })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  isActiveOnly?: boolean;
}
