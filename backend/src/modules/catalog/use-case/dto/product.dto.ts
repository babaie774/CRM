import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';
import {
  EXAMPLE_PRODUCT_NAME,
  EXAMPLE_UNIT,
} from '@modules/base/swagger/domain/constant';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import {
  PRODUCT_DESCRIPTION_MAX_LENGTH,
  PRODUCT_MAX_PRICE,
  PRODUCT_MAX_TAX_RATE,
  PRODUCT_NAME_MAX_LENGTH,
  PRODUCT_SHORT_MAX_LENGTH,
  PRODUCT_UNIT_MAX_LENGTH,
} from '../../domain/constant';
import { Product } from '../../domain/entity';

export class SaveProductRequestDto {
  @ApiProperty({ example: EXAMPLE_PRODUCT_NAME })
  @IsString()
  @MaxLength(PRODUCT_NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(PRODUCT_SHORT_MAX_LENGTH)
  sku?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(PRODUCT_SHORT_MAX_LENGTH)
  category?: string;

  @ApiPropertyOptional({ example: EXAMPLE_UNIT })
  @IsOptional()
  @IsString()
  @MaxLength(PRODUCT_UNIT_MAX_LENGTH)
  unit?: string;

  @ApiProperty({ description: 'Rials.' })
  @IsInt()
  @Min(0)
  @Max(PRODUCT_MAX_PRICE)
  unitPrice!: number;

  @ApiPropertyOptional({
    nullable: true,
    example: '2027-03-20',
    description: 'The base price holds until this day (09.02).',
  })
  @IsOptional()
  @IsDateString()
  priceValidUntil?: string | null;

  @ApiPropertyOptional({ description: 'Percent.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(PRODUCT_MAX_TAX_RATE)
  taxRate?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(PRODUCT_DESCRIPTION_MAX_LENGTH)
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class ProductListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(PRODUCT_NAME_MAX_LENGTH)
  search?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(PRODUCT_SHORT_MAX_LENGTH)
  category?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  isActive?: boolean;
}

export class ProductResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ nullable: true }) sku!: string | null;
  @ApiProperty({ nullable: true }) category!: string | null;
  @ApiProperty({ nullable: true }) unit!: string | null;
  @ApiProperty() unitPrice!: number;
  @ApiProperty({ nullable: true }) priceValidUntil!: string | null;
  @ApiProperty() taxRate!: number;
  @ApiProperty({ nullable: true }) description!: string | null;
  @ApiProperty() isActive!: boolean;
  @ApiProperty() createdAt!: string;

  static fromEntity(product: Product): ProductResponseDto {
    return {
      id: product.id,
      name: product.name,
      sku: product.sku,
      category: product.category,
      unit: product.unit,
      unitPrice: product.unitPrice,
      priceValidUntil: product.priceValidUntil,
      taxRate: product.taxRate,
      description: product.description,
      isActive: product.isActive,
      createdAt: product.createdAt.toISOString(),
    };
  }
}
