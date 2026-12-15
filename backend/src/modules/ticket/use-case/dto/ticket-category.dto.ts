import { EXAMPLE_TICKET_CATEGORY } from '@modules/base/swagger/domain/constant';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import {
  TICKET_CATEGORY_NAME_MAX_LENGTH,
  TICKET_SLA_HOURS_MAX,
} from '../../domain/constant';
import { TicketCategory } from '../../domain/entity';

export class SaveTicketCategoryRequestDto {
  @ApiProperty({ example: EXAMPLE_TICKET_CATEGORY })
  @IsString()
  @MaxLength(TICKET_CATEGORY_NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({
    example: 4,
    description: 'Hours to the first answer at normal priority.',
  })
  @IsInt()
  @Min(1)
  @Max(TICKET_SLA_HOURS_MAX)
  responseHours!: number;

  @ApiProperty({
    example: 48,
    description: 'Hours to resolution at normal priority.',
  })
  @IsInt()
  @Min(1)
  @Max(TICKET_SLA_HOURS_MAX)
  resolveHours!: number;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  defaultAssigneeUserId?: string | null;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class TicketCategoryListQueryRequestDto {
  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  includeInactive = false;
}

export class TicketCategoryResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() responseHours!: number;
  @ApiProperty() resolveHours!: number;
  @ApiProperty({ nullable: true }) defaultAssigneeUserId!: string | null;
  @ApiProperty() isActive!: boolean;

  static fromEntity(category: TicketCategory): TicketCategoryResponseDto {
    return {
      id: category.id,
      name: category.name,
      responseHours: category.responseHours,
      resolveHours: category.resolveHours,
      defaultAssigneeUserId: category.defaultAssigneeUserId,
      isActive: category.isActive,
    };
  }
}
