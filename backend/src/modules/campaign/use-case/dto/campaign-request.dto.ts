import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

import {
  CAMPAIGN_AUDIENCE_MAX_LENGTH,
  CAMPAIGN_COST_NOTE_MAX_LENGTH,
  CAMPAIGN_MAX_AMOUNT,
  CAMPAIGN_NAME_MAX_LENGTH,
  CAMPAIGN_NOTES_MAX_LENGTH,
  CAMPAIGN_UTM_MAX_LENGTH,
} from '../../domain/constant';
import { CampaignChannel, CampaignStatus } from '../../domain/enum';

export class SaveCampaignRequestDto {
  @ApiProperty({ example: 'Konkur Azar' })
  @IsString()
  @MinLength(1)
  @MaxLength(CAMPAIGN_NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ enum: CampaignChannel })
  @IsEnum(CampaignChannel)
  channel!: CampaignChannel;

  @ApiPropertyOptional({ enum: CampaignStatus })
  @IsOptional()
  @IsEnum(CampaignStatus)
  status?: CampaignStatus;

  @ApiPropertyOptional({ example: '2026-12-01', nullable: true })
  @IsOptional()
  @IsDateString()
  startsOn?: string | null;

  @ApiPropertyOptional({ example: '2026-12-30', nullable: true })
  @IsOptional()
  @IsDateString()
  endsOn?: string | null;

  @ApiPropertyOptional({
    description: 'Planned spend in rials.',
    nullable: true,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(CAMPAIGN_MAX_AMOUNT)
  budget?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(CAMPAIGN_AUDIENCE_MAX_LENGTH)
  targetAudience?: string | null;

  @ApiPropertyOptional({
    example: 'konkur-azar',
    description: 'Leads with this utm_campaign join the campaign.',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(CAMPAIGN_UTM_MAX_LENGTH)
  utmCampaign?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(CAMPAIGN_NOTES_MAX_LENGTH)
  notes?: string | null;
}

export class CampaignListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: CampaignStatus })
  @IsOptional()
  @IsEnum(CampaignStatus)
  status?: CampaignStatus;

  @ApiPropertyOptional({ enum: CampaignChannel })
  @IsOptional()
  @IsEnum(CampaignChannel)
  channel?: CampaignChannel;

  @ApiPropertyOptional({ description: 'Part of the name.' })
  @IsOptional()
  @IsString()
  @MaxLength(CAMPAIGN_NAME_MAX_LENGTH)
  search?: string;
}

export class AddCampaignCostRequestDto {
  @ApiProperty({ description: 'Rials.' })
  @IsInt()
  @Min(1)
  @Max(CAMPAIGN_MAX_AMOUNT)
  amount!: number;

  @ApiProperty({ example: '2026-12-10' })
  @IsDateString()
  spentOn!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(CAMPAIGN_COST_NOTE_MAX_LENGTH)
  note?: string;
}
