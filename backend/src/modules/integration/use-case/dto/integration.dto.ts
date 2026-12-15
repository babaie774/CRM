import { AccessSection } from '@modules/base/auth/domain/enum';
import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';
import {
  EXAMPLE_API_KEY_NAME,
  EXAMPLE_WEBHOOK_DESCRIPTION,
} from '@modules/base/swagger/domain/constant';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

import {
  API_KEY_NAME_MAX_LENGTH,
  WEBHOOK_URL_MAX_LENGTH,
} from '../../domain/constant';
import { ApiKey, WebhookDelivery, WebhookEndpoint } from '../../domain/entity';
import { WebhookDeliveryStatus } from '../../domain/enum';

const WEBHOOK_DESCRIPTION_MAX_LENGTH = 120;
const WEBHOOK_MAX_EVENTS = 60;

export class CreateApiKeyRequestDto {
  @ApiProperty({ example: EXAMPLE_API_KEY_NAME })
  @IsString()
  @MinLength(1)
  @MaxLength(API_KEY_NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional({ description: 'Without it the key can only read.' })
  @IsOptional()
  @IsBoolean()
  canWrite?: boolean;

  @ApiPropertyOptional({ example: '2027-12-31T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  expiresAt?: string;

  @ApiPropertyOptional({
    enum: AccessSection,
    isArray: true,
    description: 'Sections the key may use. Leave it out for every section.',
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsEnum(AccessSection, { each: true })
  sections?: AccessSection[];

  @ApiPropertyOptional({
    description:
      'A test key: read-only and valid for 7 days, for trying the API from the docs.',
  })
  @IsOptional()
  @IsBoolean()
  isTest?: boolean;
}

export class ApiKeyResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ example: 'crm_3f9a1c2b7d4e' }) displayPrefix!: string;
  @ApiProperty() canWrite!: boolean;
  @ApiProperty({ enum: AccessSection, isArray: true, nullable: true })
  sections!: AccessSection[] | null;
  @ApiProperty() isTest!: boolean;
  @ApiProperty({ nullable: true }) expiresAt!: string | null;
  @ApiProperty({ nullable: true }) lastUsedAt!: string | null;
  @ApiProperty({ nullable: true }) revokedAt!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(key: ApiKey): ApiKeyResponseDto {
    return {
      id: key.id,
      name: key.name,
      displayPrefix: key.displayPrefix,
      canWrite: key.canWrite,
      sections: key.sections,
      isTest: key.isTest,
      expiresAt: key.expiresAt?.toISOString() ?? null,
      lastUsedAt: key.lastUsedAt?.toISOString() ?? null,
      revokedAt: key.revokedAt?.toISOString() ?? null,
      createdAt: key.createdAt.toISOString(),
    };
  }
}

export class CreatedApiKeyResponseDto extends ApiKeyResponseDto {
  @ApiProperty({
    description:
      'The whole key. Shown only in this response; send it in the X-Api-Key header.',
  })
  key!: string;
}

export class SaveWebhookRequestDto {
  @ApiProperty({ example: 'https://hooks.example.com/crm' })
  @IsString()
  @MaxLength(WEBHOOK_URL_MAX_LENGTH)
  url!: string;

  @ApiPropertyOptional({ example: EXAMPLE_WEBHOOK_DESCRIPTION })
  @IsOptional()
  @IsString()
  @MaxLength(WEBHOOK_DESCRIPTION_MAX_LENGTH)
  description?: string;

  @ApiProperty({
    type: [String],
    example: ['contact.create', 'order.update'],
    description:
      '<record>.<create|update|delete|restore|merge>, or "*" for all.',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(WEBHOOK_MAX_EVENTS)
  @IsString({ each: true })
  events!: string[];

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class WebhookResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() url!: string;
  @ApiProperty({ nullable: true }) description!: string | null;
  @ApiProperty({ type: [String] }) events!: string[];
  @ApiProperty() isActive!: boolean;
  @ApiProperty({ description: 'Last 4 characters of the signing secret.' })
  secretHint!: string;
  @ApiProperty() createdAt!: string;

  static fromEntity(endpoint: WebhookEndpoint): WebhookResponseDto {
    return {
      id: endpoint.id,
      url: endpoint.url,
      description: endpoint.description,
      events: endpoint.events,
      isActive: endpoint.isActive,
      secretHint: endpoint.secret.slice(-4),
      createdAt: endpoint.createdAt.toISOString(),
    };
  }
}

export class WebhookWithSecretResponseDto extends WebhookResponseDto {
  @ApiProperty({ description: 'HMAC key; shown on create and rotate only.' })
  secret!: string;
}

export class WebhookDeliveryQueryRequestDto extends PageQueryRequestDto {}

export class WebhookDeliveryResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() event!: string;
  @ApiProperty({ enum: WebhookDeliveryStatus }) status!: WebhookDeliveryStatus;
  @ApiProperty() attempts!: number;
  @ApiProperty() nextAttemptAt!: string;
  @ApiProperty({ nullable: true }) responseStatus!: number | null;
  @ApiProperty({ nullable: true }) lastError!: string | null;
  @ApiProperty({ nullable: true }) deliveredAt!: string | null;
  @ApiProperty() payload!: Record<string, unknown>;
  @ApiProperty() createdAt!: string;

  static fromEntity(delivery: WebhookDelivery): WebhookDeliveryResponseDto {
    return {
      id: delivery.id,
      event: delivery.event,
      status: delivery.status,
      attempts: delivery.attempts,
      nextAttemptAt: delivery.nextAttemptAt.toISOString(),
      responseStatus: delivery.responseStatus,
      lastError: delivery.lastError,
      deliveredAt: delivery.deliveredAt?.toISOString() ?? null,
      payload: delivery.payload,
      createdAt: delivery.createdAt.toISOString(),
    };
  }
}

export class WebhookEventCatalogResponseDto {
  @ApiProperty({ type: [String] }) events!: string[];
}
