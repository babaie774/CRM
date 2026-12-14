import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

import { PASSPHRASE_MIN_LENGTH } from '../../domain/constant';

const TEXT_MAX = 200;

export class ExportRequestDto {
  @ApiProperty({
    description: "The owner's own sign-in password, asked again.",
  })
  @IsString()
  @MinLength(1)
  @MaxLength(TEXT_MAX)
  password!: string;

  @ApiProperty({
    description: 'Pass phrase that locks the file; needed again to import it.',
  })
  @IsString()
  @MinLength(PASSPHRASE_MIN_LENGTH)
  @MaxLength(TEXT_MAX)
  passphrase!: string;
}

export class PreviewImportRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(TEXT_MAX)
  passphrase!: string;
}

export class ApplyImportRequestDto extends PreviewImportRequestDto {
  @ApiProperty({
    description: "The owner's own sign-in password, asked again.",
  })
  @IsString()
  @MinLength(1)
  @MaxLength(TEXT_MAX)
  password!: string;

  @ApiProperty({
    description: "This organization's short name, typed to confirm.",
  })
  @IsString()
  @MinLength(1)
  @MaxLength(TEXT_MAX)
  confirmSlug!: string;
}

export type ExportInput = ExportRequestDto;
export type ApplyImportInput = ApplyImportRequestDto;

export class ExportResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() fileName!: string;
  @ApiProperty() size!: number;
  @ApiProperty() rows!: number;
  @ApiProperty() files!: number;
}

export class UploadedImportResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() size!: number;
}

export class ImportTableResponseDto {
  @ApiProperty() table!: string;
  @ApiProperty() incoming!: number;
  @ApiProperty() current!: number;
  @ApiProperty({ description: 'Not in this version; its rows are skipped.' })
  isIgnored!: boolean;
}

export class ImportPreviewResponseDto {
  @ApiProperty() sourceName!: string;
  @ApiProperty() sourceSlug!: string;
  @ApiProperty() exportedAt!: string;
  @ApiProperty({ description: 'Type this to confirm the import.' })
  targetSlug!: string;
  @ApiProperty({ type: [ImportTableResponseDto] })
  tables!: ImportTableResponseDto[];
  @ApiProperty() files!: number;
  @ApiProperty() activeUsers!: number;
  @ApiProperty() maxUsers!: number;
  @ApiProperty() canApply!: boolean;
}

export type ExportResult = ExportResponseDto;
export type ImportPreview = ImportPreviewResponseDto;
