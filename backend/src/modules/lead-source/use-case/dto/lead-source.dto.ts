import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

import {
  LEAD_SOURCE_NAME_MAX_LENGTH,
  LEAD_SOURCE_SECRET_MAX_LENGTH,
} from '../../domain/constant';
import { LeadSource, LeadSourceEvent } from '../../domain/entity';
import { LeadSourceEventStatus, LeadSourceKind } from '../../domain/enum';

const SECRET_NOTE = 'Write-only. Leave out to keep the saved value.';

export class SaveLeadSourceRequestDto {
  @ApiProperty({ example: 'Divar - Tehran branch' })
  @IsString()
  @MinLength(1)
  @MaxLength(LEAD_SOURCE_NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ enum: LeadSourceKind })
  @IsEnum(LeadSourceKind)
  kind!: LeadSourceKind;

  @ApiProperty()
  @IsBoolean()
  isActive!: boolean;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  campaignId?: string | null;

  @ApiPropertyOptional({
    description: `Divar, Sheypoor and other: sent in x-webhook-secret. ${SECRET_NOTE}`,
  })
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_SOURCE_SECRET_MAX_LENGTH)
  sharedSecret?: string;

  @ApiPropertyOptional({
    description: `Instagram: Meta app secret. ${SECRET_NOTE}`,
  })
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_SOURCE_SECRET_MAX_LENGTH)
  appSecret?: string;

  @ApiPropertyOptional({
    description: `Instagram: the verify token typed in Meta. ${SECRET_NOTE}`,
  })
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_SOURCE_SECRET_MAX_LENGTH)
  verifyToken?: string;

  @ApiPropertyOptional({
    description: `Instagram: page token with leads_retrieval. ${SECRET_NOTE}`,
  })
  @IsOptional()
  @IsString()
  @MaxLength(LEAD_SOURCE_SECRET_MAX_LENGTH)
  pageAccessToken?: string;
}

export class LeadSourceEventQueryRequestDto extends PageQueryRequestDto {}

export class LeadSourceResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ enum: LeadSourceKind }) kind!: LeadSourceKind;
  @ApiProperty({ description: 'Webhook address path, after the site origin.' })
  webhookPath!: string;
  @ApiProperty() isActive!: boolean;
  @ApiProperty({ nullable: true, type: String }) campaignId!: string | null;
  @ApiProperty() leadCount!: number;
  @ApiProperty({ nullable: true, type: Date }) lastReceivedAt!: Date | null;
  @ApiProperty({ nullable: true, type: String }) lastError!: string | null;
  @ApiProperty() hasSharedSecret!: boolean;
  @ApiProperty() hasAppSecret!: boolean;
  @ApiProperty() hasVerifyToken!: boolean;
  @ApiProperty() hasPageAccessToken!: boolean;
  @ApiProperty() createdAt!: Date;

  static fromEntity(
    source: LeadSource,
    secrets: Record<'shared' | 'app' | 'verify' | 'page', boolean>
  ): LeadSourceResponseDto {
    return {
      id: source.id,
      name: source.name,
      kind: source.kind,
      webhookPath: `/api/public/lead-sources/${source.token}`,
      isActive: source.isActive,
      campaignId: source.campaignId,
      leadCount: source.leadCount,
      lastReceivedAt: source.lastReceivedAt,
      lastError: source.lastError,
      hasSharedSecret: secrets.shared,
      hasAppSecret: secrets.app,
      hasVerifyToken: secrets.verify,
      hasPageAccessToken: secrets.page,
      createdAt: source.createdAt,
    };
  }
}

export class LeadSourceEventResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() externalId!: string;
  @ApiProperty({ enum: LeadSourceEventStatus }) status!: LeadSourceEventStatus;
  @ApiProperty({ nullable: true, type: String }) leadId!: string | null;
  @ApiProperty({ nullable: true, type: String }) contactName!: string | null;
  @ApiProperty({ nullable: true, type: String }) error!: string | null;
  @ApiProperty() createdAt!: Date;

  static fromEntity(event: LeadSourceEvent): LeadSourceEventResponseDto {
    return {
      id: event.id,
      externalId: event.externalId,
      status: event.status,
      leadId: event.leadId,
      contactName: event.contactName,
      error: event.error,
      createdAt: event.createdAt,
    };
  }
}

export class LeadIntakeResponseDto {
  @ApiProperty() received!: number;
  @ApiProperty() created!: number;
  @ApiProperty() duplicates!: number;
  @ApiProperty() failed!: number;
}
