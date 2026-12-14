import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { DocSectionType, DocTemplateKind } from '../../domain/enum';

export class DocTemplateResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ enum: DocTemplateKind }) kind!: DocTemplateKind;
  @ApiProperty() body!: string;
  @ApiProperty({ nullable: true }) logoData!: string | null;
  @ApiProperty() isDefault!: boolean;
  @ApiProperty() updatedAt!: Date;
}

export class DocFieldResponseDto {
  @ApiProperty() key!: string;
  @ApiProperty() label!: string;
}

export class DocItemResponseDto {
  @ApiProperty() description!: string;
  @ApiProperty() quantity!: string;
  @ApiProperty() unitPrice!: string;
  @ApiProperty() discount!: string;
  @ApiProperty() tax!: string;
  @ApiProperty() total!: string;
}

export class DocSectionResponseDto {
  @ApiProperty({ enum: DocSectionType }) type!: DocSectionType;
  @ApiPropertyOptional() text?: string;
  @ApiPropertyOptional({ type: [DocItemResponseDto] })
  rows?: DocItemResponseDto[];
}

export class DocColumnsResponseDto {
  @ApiProperty() description!: string;
  @ApiProperty() quantity!: string;
  @ApiProperty() unitPrice!: string;
  @ApiProperty() discount!: string;
  @ApiProperty() tax!: string;
  @ApiProperty() total!: string;
}

export class RenderedDocResponseDto {
  @ApiProperty() name!: string;
  @ApiProperty({ nullable: true }) logoData!: string | null;
  @ApiProperty({ type: [DocSectionResponseDto] })
  sections!: DocSectionResponseDto[];
  @ApiProperty({ type: DocColumnsResponseDto }) columns!: DocColumnsResponseDto;
}
