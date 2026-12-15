import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

import {
  KB_BODY_MAX_LENGTH,
  KB_CATEGORY_NAME_MAX_LENGTH,
  KB_EXCERPT_LENGTH,
  KB_MAX_TAGS,
  KB_SEARCH_MAX_LENGTH,
  KB_TAG_MAX_LENGTH,
  KB_TITLE_MAX_LENGTH,
} from '../../domain/constant';
import { KbArticle, KbCategory } from '../../domain/entity';

export class SaveKbCategoryRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(KB_CATEGORY_NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

export class KbCategoryResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() sortOrder!: number;

  static fromEntity(row: KbCategory): KbCategoryResponseDto {
    return { id: row.id, name: row.name, sortOrder: row.sortOrder };
  }
}

export class SaveKbArticleRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(KB_TITLE_MAX_LENGTH)
  title!: string;

  @ApiProperty({ description: 'Plain text; line breaks are kept.' })
  @IsString()
  @MaxLength(KB_BODY_MAX_LENGTH)
  body!: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  categoryId?: string | null;

  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMaxSize(KB_MAX_TAGS)
  @IsString({ each: true })
  @MaxLength(KB_TAG_MAX_LENGTH, { each: true })
  tags!: string[];

  @ApiProperty({ description: 'Customers find it in the portal.' })
  @IsBoolean()
  isPublished!: boolean;
}

export class KbArticleListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(KB_SEARCH_MAX_LENGTH)
  search?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  categoryId?: string;
}

export class KbArticleSummaryResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() title!: string;
  @ApiProperty() excerpt!: string;
  @ApiProperty({ nullable: true }) categoryId!: string | null;
  @ApiProperty({ type: [String] }) tags!: string[];
  @ApiProperty() isPublished!: boolean;
  @ApiProperty() viewCount!: number;
  @ApiProperty() updatedAt!: string;

  static fromEntity(row: KbArticle): KbArticleSummaryResponseDto {
    return {
      id: row.id,
      title: row.title,
      excerpt: row.body.slice(0, KB_EXCERPT_LENGTH),
      categoryId: row.categoryId,
      tags: row.tags,
      isPublished: row.isPublished,
      viewCount: row.viewCount,
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}

export class KbArticleResponseDto extends KbArticleSummaryResponseDto {
  @ApiProperty() body!: string;

  static fromArticle(row: KbArticle): KbArticleResponseDto {
    return { ...KbArticleSummaryResponseDto.fromEntity(row), body: row.body };
  }
}
