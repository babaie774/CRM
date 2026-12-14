import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

import {
  TOUCH_NOTE_MAX_LENGTH,
  TOUCH_SOURCE_MAX_LENGTH,
} from '../../domain/constant';
import { AttributionModel, TouchKind } from '../../domain/enum';

export class AddTouchRequestDto {
  @ApiProperty({ enum: TouchKind })
  @IsEnum(TouchKind)
  kind!: TouchKind;

  @ApiPropertyOptional({ description: 'For kind campaign.' })
  @IsOptional()
  @IsUUID()
  campaignId?: string;

  @ApiPropertyOptional({ description: 'For kind referral: who referred.' })
  @IsOptional()
  @IsUUID()
  referrerContactId?: string;

  @ApiPropertyOptional({ description: 'For kind source, such as a fair.' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(TOUCH_SOURCE_MAX_LENGTH)
  source?: string;

  @ApiPropertyOptional({ description: 'When it happened; now by default.' })
  @IsOptional()
  @IsDateString()
  touchedAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(TOUCH_NOTE_MAX_LENGTH)
  note?: string;
}

export class AttributionQueryRequestDto {
  @ApiProperty({ example: '2026-01-01' })
  @IsDateString()
  from!: string;

  @ApiProperty({ example: '2026-12-31', description: 'Inclusive.' })
  @IsDateString()
  to!: string;

  @ApiPropertyOptional({
    enum: AttributionModel,
    default: AttributionModel.LINEAR,
  })
  @IsOptional()
  @IsEnum(AttributionModel)
  model?: AttributionModel;
}

export class TouchResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: TouchKind }) kind!: TouchKind;
  @ApiProperty({ nullable: true, type: String }) campaignId!: string | null;
  @ApiProperty({ nullable: true, type: String }) campaignName!: string | null;
  @ApiProperty({ nullable: true, type: String })
  referrerContactId!: string | null;
  @ApiProperty({ nullable: true, type: String })
  referrerName!: string | null;
  @ApiProperty({ nullable: true, type: String }) source!: string | null;
  @ApiProperty({ nullable: true, type: String }) leadId!: string | null;
  @ApiProperty() touchedAt!: Date;
  @ApiProperty({ nullable: true, type: String }) note!: string | null;
}

export class AttributionRowResponseDto {
  @ApiProperty({ enum: TouchKind }) kind!: TouchKind;
  @ApiProperty({ description: 'Campaign id, referrer contact id or source.' })
  key!: string;
  @ApiProperty() label!: string;
  @ApiProperty({ description: 'Paying customers this channel touched.' })
  customers!: number;
  @ApiProperty({ description: 'Touches of those customers.' })
  touches!: number;
  @ApiProperty({ description: 'Revenue credited, in rials.' })
  revenue!: number;
}

export class AttributionReportResponseDto {
  @ApiProperty({ enum: AttributionModel }) model!: AttributionModel;
  @ApiProperty({ description: 'All money paid in the range, in rials.' })
  totalRevenue!: number;
  @ApiProperty({ description: 'Paid by customers with no touch.' })
  unattributed!: number;
  @ApiProperty({ type: [AttributionRowResponseDto] })
  rows!: AttributionRowResponseDto[];
}
