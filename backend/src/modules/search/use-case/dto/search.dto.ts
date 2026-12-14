import {
  EXAMPLE_SAVED_FILTER_NAME,
  EXAMPLE_SEARCH_TERM,
} from '@modules/base/swagger/domain/constant';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

import {
  SAVED_FILTER_NAME_MAX_LENGTH,
  SEARCH_DEFAULT_LIMIT_PER_TYPE,
  SEARCH_MAX_LIMIT_PER_TYPE,
  SEARCH_TERM_MAX_LENGTH,
  SEARCH_TERM_MIN_LENGTH,
} from '../../domain/constant';
import { SavedFilter } from '../../domain/entity';
import { SavedFilterScope } from '../../domain/enum';

export class SearchQueryRequestDto {
  @ApiProperty({
    example: EXAMPLE_SEARCH_TERM,
    description: 'Part of a name, a phone number, a ticket or invoice number.',
  })
  @IsString()
  @MinLength(SEARCH_TERM_MIN_LENGTH)
  @MaxLength(SEARCH_TERM_MAX_LENGTH)
  q!: string;

  @ApiPropertyOptional({
    default: SEARCH_DEFAULT_LIMIT_PER_TYPE,
    maximum: SEARCH_MAX_LIMIT_PER_TYPE,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(SEARCH_MAX_LIMIT_PER_TYPE)
  limit: number = SEARCH_DEFAULT_LIMIT_PER_TYPE;
}

export class SearchHitResponseDto {
  @ApiProperty({ example: 'contact' }) type!: string;
  @ApiProperty() id!: string;
  @ApiProperty() title!: string;
  @ApiProperty({ nullable: true }) subtitle!: string | null;
  @ApiProperty({ example: '/contacts/<id>' }) link!: string;
}

export class SaveSavedFilterRequestDto {
  @ApiProperty({ enum: SavedFilterScope })
  @IsEnum(SavedFilterScope)
  scope!: SavedFilterScope;

  @ApiProperty({ example: EXAMPLE_SAVED_FILTER_NAME })
  @IsString()
  @MinLength(1)
  @MaxLength(SAVED_FILTER_NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({
    example: { view: 'mine', dueTo: 'today' },
    description: "The list page's URL parameters, as strings.",
  })
  @IsObject()
  query!: Record<string, string>;

  @ApiPropertyOptional({ description: 'Show the filter to the whole team.' })
  @IsOptional()
  @IsBoolean()
  isShared?: boolean;
}

export class SavedFilterListQueryRequestDto {
  @ApiProperty({ enum: SavedFilterScope })
  @IsEnum(SavedFilterScope)
  scope!: SavedFilterScope;
}

export class SavedFilterResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: SavedFilterScope }) scope!: SavedFilterScope;
  @ApiProperty() name!: string;
  @ApiProperty() query!: Record<string, string>;
  @ApiProperty() isShared!: boolean;
  @ApiProperty() isMine!: boolean;

  static fromEntity(
    filter: SavedFilter,
    userId: string
  ): SavedFilterResponseDto {
    return {
      id: filter.id,
      scope: filter.scope,
      name: filter.name,
      query: filter.query,
      isShared: filter.isShared,
      isMine: filter.ownerUserId === userId,
    };
  }
}
