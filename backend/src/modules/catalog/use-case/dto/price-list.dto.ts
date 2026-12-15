import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

import {
  MAX_PERCENT,
  PRICE_LIST_MAX_CONTACTS,
  PRICE_LIST_MAX_ITEMS,
  PRICE_LIST_MAX_PRIORITY,
  PRICE_LIST_NAME_MAX_LENGTH,
  PRICE_LIST_TAG_MAX_LENGTH,
  PRODUCT_MAX_PRICE,
} from '../../domain/constant';
import { PriceList, PricingSettings } from '../../domain/entity';

export class PriceListItemRequestDto {
  @ApiProperty()
  @IsUUID()
  productId!: string;

  @ApiProperty({ description: 'Rials.' })
  @IsInt()
  @Min(0)
  @Max(PRODUCT_MAX_PRICE)
  unitPrice!: number;
}

export class SavePriceListRequestDto {
  @ApiProperty({ example: 'VIP customers' })
  @IsString()
  @MaxLength(PRICE_LIST_NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional({
    nullable: true,
    description: 'Contacts with this tag (customer group).',
  })
  @IsOptional()
  @IsString()
  @MaxLength(PRICE_LIST_TAG_MAX_LENGTH)
  contactTag?: string | null;

  @ApiPropertyOptional({
    type: [String],
    description: 'Contacts of a contract.',
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(PRICE_LIST_MAX_CONTACTS)
  @IsUUID('4', { each: true })
  contactIds?: string[];

  @ApiPropertyOptional({ nullable: true, example: '2026-12-01' })
  @IsOptional()
  @IsDateString()
  validFrom?: string | null;

  @ApiPropertyOptional({ nullable: true, example: '2026-12-31' })
  @IsOptional()
  @IsDateString()
  validTo?: string | null;

  @ApiPropertyOptional({ description: 'Higher wins when lists overlap.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(PRICE_LIST_MAX_PRIORITY)
  priority?: number;

  @ApiProperty({ type: [PriceListItemRequestDto] })
  @IsArray()
  @ArrayMaxSize(PRICE_LIST_MAX_ITEMS)
  @ValidateNested({ each: true })
  @Type(() => PriceListItemRequestDto)
  items!: PriceListItemRequestDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class PriceQuoteQueryRequestDto {
  @ApiPropertyOptional({
    description: 'The buyer; without it, general lists only.',
  })
  @IsOptional()
  @IsUUID()
  contactId?: string;

  @ApiProperty({ description: 'Comma-separated product ids.' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.split(',').filter(Boolean) : value
  )
  @IsArray()
  @ArrayMaxSize(PRICE_LIST_MAX_ITEMS)
  @IsUUID('4', { each: true })
  productIds!: string[];
}

export class SavePricingSettingsRequestDto {
  @ApiPropertyOptional({
    nullable: true,
    description:
      'Line discount percent an expert may give alone; null = no limit.',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_PERCENT)
  maxDiscountPercent?: number | null;
}

export class PriceListItemResponseDto {
  @ApiProperty() productId!: string;
  @ApiProperty() unitPrice!: number;
}

export class PriceListResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ nullable: true }) contactTag!: string | null;
  @ApiProperty({ type: [String] }) contactIds!: string[];
  @ApiProperty({ nullable: true }) validFrom!: string | null;
  @ApiProperty({ nullable: true }) validTo!: string | null;
  @ApiProperty() priority!: number;
  @ApiProperty({ type: [PriceListItemResponseDto] })
  items!: PriceListItemResponseDto[];
  @ApiProperty() isActive!: boolean;

  static fromEntity(list: PriceList): PriceListResponseDto {
    return {
      id: list.id,
      name: list.name,
      contactTag: list.contactTag,
      contactIds: list.contactIds,
      validFrom: list.validFrom,
      validTo: list.validTo,
      priority: list.priority,
      items: list.items,
      isActive: list.isActive,
    };
  }
}

export class ProductPriceResponseDto {
  @ApiProperty() productId!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ description: 'Rials, after the price list.' })
  unitPrice!: number;
  @ApiProperty() basePrice!: number;
  @ApiProperty() taxRate!: number;
  @ApiProperty({ nullable: true }) unit!: string | null;
  @ApiProperty({ nullable: true }) priceListName!: string | null;
  @ApiProperty({ nullable: true }) priceValidUntil!: string | null;
  @ApiProperty({ description: 'The base price date has passed (09.02).' })
  isPriceExpired!: boolean;
}

export class PricingSettingsResponseDto {
  @ApiProperty({ nullable: true }) maxDiscountPercent!: number | null;

  static fromEntity(
    settings: PricingSettings | null
  ): PricingSettingsResponseDto {
    return { maxDiscountPercent: settings?.maxDiscountPercent ?? null };
  }
}
