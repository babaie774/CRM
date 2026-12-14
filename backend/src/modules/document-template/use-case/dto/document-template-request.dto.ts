import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

import {
  DOC_TEMPLATE_MESSAGES as M,
  DT_BODY_MAX_LENGTH,
  DT_LOGO_MAX_LENGTH,
  DT_LOGO_PATTERN,
  DT_NAME_MAX_LENGTH,
} from '../../domain/constant';
import { DocTemplateKind } from '../../domain/enum';

export class SaveDocTemplateRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(DT_NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ enum: DocTemplateKind })
  @IsEnum(DocTemplateKind)
  kind!: DocTemplateKind;

  @ApiProperty({
    description:
      'Text with {{fields}}; a line holding only {{items}} prints the table of lines.',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(DT_BODY_MAX_LENGTH)
  body!: string;

  @ApiPropertyOptional({
    nullable: true,
    description: 'A data URL (PNG, JPG, WEBP or SVG), at most 300 KB.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(DT_LOGO_MAX_LENGTH)
  @Matches(DT_LOGO_PATTERN, { message: M.LOGO_INVALID })
  logoData?: string | null;

  @ApiProperty()
  @IsBoolean()
  isDefault!: boolean;
}

export class DocTemplateQueryRequestDto {
  @ApiPropertyOptional({ enum: DocTemplateKind })
  @IsOptional()
  @IsEnum(DocTemplateKind)
  kind?: DocTemplateKind;
}

export class DocFieldsQueryRequestDto {
  @ApiProperty({ enum: DocTemplateKind })
  @IsEnum(DocTemplateKind)
  kind!: DocTemplateKind;
}

export class RenderDocRequestDto {
  @ApiProperty({
    description: 'The invoice, contract or contact to fill from.',
  })
  @IsUUID()
  recordId!: string;
}
